// Rules that keep the steps of a batch in order: order, reception, inspection and dispatch.
// The contract is documented in docs/api.md.

import { getDb, nextId, todayIso } from '../db';
import type { MockResponse, Route } from '../routes';
import { getTranslate, type Translate } from '../forms/translations';
import { asRecord, ISO_DATE } from '../validation';

export function isBatchOrdered(batchNumber: unknown): boolean {
  return getDb().productionOrders.some((order) => order.customFields.batchNumber === batchNumber);
}

export function isBatchReceived(batchNumber: unknown): boolean {
  return getDb().birdReceptions.some((reception) => reception.batchNumber === batchNumber);
}

export function isBatchApproved(batchNumber: unknown): boolean {
  return getDb().qualityInspections.some(
    (inspection) => inspection.customFields.batchNumber === batchNumber && inspection.result === 'APPROVED',
  );
}

// A customer may not choose the bird type in the order, and then any type is accepted.
function isOrderedBirdType(batchNumber: unknown, birdType: unknown): boolean {
  const order = getDb().productionOrders.find((candidate) => candidate.customFields.batchNumber === batchNumber);
  const orderedType = order?.customFields.birdType;
  return orderedType === undefined || orderedType === birdType;
}

// Two decimals, because sums of decimals are not exact: 0.1 + 0.2 is 0.30000000000000004.
export const round = (weight: number) => Math.round(weight * 100) / 100;

export function getReceivedWeight(batchNumber: unknown): number {
  const reception = getDb().birdReceptions.find((candidate) => candidate.batchNumber === batchNumber);
  return round(Number(reception?.data.birdCount ?? 0) * Number(reception?.data.averageWeight ?? 0));
}

export function getDispatchedWeight(batchNumber: unknown): number {
  const dispatches = getDb().dispatches.filter((candidate) => candidate.batchNumber === batchNumber);
  return round(dispatches.reduce((total, { data }) => total + Number(data.netWeight), 0));
}

const isFilled = (value: unknown) => typeof value === 'string' && value.trim() !== '';
const isPositive = (value: unknown) => typeof value === 'number' && value > 0;
const isZeroOrMore = (value: unknown) => typeof value === 'number' && value >= 0;
const isPositiveInteger = (value: unknown) => isPositive(value) && Number.isInteger(value);
const isPastDate = (value: unknown) => typeof value === 'string' && ISO_DATE.test(value) && value <= todayIso();

// An optional value can be missing, but when it comes it must be right.
function isOptionalCount(value: unknown, max: unknown): boolean {
  return value === undefined || (isZeroOrMore(value) && Number.isInteger(value) && Number(value) <= Number(max));
}

const REQUIRED = 'This field is required.';
const NEGATIVE = 'This must be zero or more.';
const NOT_POSITIVE = 'This must be a positive number.';
const NOT_POSITIVE_INTEGER = 'This must be a positive whole number.';
const FUTURE_DATE = 'This date is required and cannot be in the future.';

type Check = [field: string, isValid: boolean, code: string, message: string];

function getErrors(checks: Check[], translate: Translate) {
  return checks
    .filter(([, isValid]) => !isValid)
    .map(([field, , code, message]) => ({ field, code, message: translate(message) }));
}

function getConflict(code: string, message: string): MockResponse {
  return { status: 409, body: { errors: [{ field: null, code, message }] } };
}

// ---------------------------------------------------------------------------
// POST /api/bird-receptions
// ---------------------------------------------------------------------------
const createBirdReception: Route = {
  method: 'POST',
  path: '/api/bird-receptions',
  handle: ({ body, query }) => {
    const translate = getTranslate(query.get('lang'));
    const input = asRecord(body);
    const batchNumber = input.batchNumber as string;

    const errors = getErrors(
      [
        ['batchNumber', isBatchOrdered(batchNumber), 'UNKNOWN_BATCH', 'There is no production order for this batch.'],
        ['truckPlate', isFilled(input.truckPlate), 'REQUIRED', REQUIRED],
        ['originFarm', isFilled(input.originFarm), 'REQUIRED', REQUIRED],
        [
          'birdType',
          isFilled(input.birdType) && isOrderedBirdType(batchNumber, input.birdType),
          'BIRD_TYPE_MISMATCH',
          'Choose the bird type of the production order of this batch.',
        ],
        ['birdCount', isPositiveInteger(input.birdCount), 'INVALID_QUANTITY', NOT_POSITIVE_INTEGER],
        ['averageWeight', isPositive(input.averageWeight), 'INVALID_WEIGHT', NOT_POSITIVE],
        [
          'deadOnArrival',
          isOptionalCount(input.deadOnArrival, input.birdCount),
          'INVALID_QUANTITY',
          'This must be a whole number, up to the number of birds.',
        ],
        ['arrivalDate', isPastDate(input.arrivalDate), 'INVALID_DATE', FUTURE_DATE],
        [
          'areDocumentsChecked',
          input.areDocumentsChecked === true,
          'DOCUMENTS_NOT_CHECKED',
          'Check the transport documents before receiving the birds.',
        ],
      ],
      translate,
    );
    if (errors.length > 0) return { status: 422, body: { errors } };

    if (isBatchReceived(batchNumber)) {
      return getConflict('DUPLICATE_RECEPTION', translate('Batch {batch} was already received.', { batch: batchNumber }));
    }

    const record = { id: nextId('BR'), batchNumber, data: input, createdAt: new Date().toISOString() };
    getDb().birdReceptions.push(record);

    const message = translate('Batch {batch}: {received} kg came in.', {
      batch: batchNumber,
      received: getReceivedWeight(batchNumber),
    });
    return { status: 201, body: { ...record, message } };
  },
};

// ---------------------------------------------------------------------------
// POST /api/cuttings
// ---------------------------------------------------------------------------
const PARTS = ['breastWeight', 'thighWeight', 'wingWeight', 'filletWeight'];

const createCutting: Route = {
  method: 'POST',
  path: '/api/cuttings',
  handle: ({ body, query }) => {
    const translate = getTranslate(query.get('lang'));
    const input = asRecord(body);
    const batchNumber = input.batchNumber as string;

    const errors = getErrors(
      [
        ['batchNumber', isBatchReceived(batchNumber), 'BATCH_NOT_RECEIVED', 'This batch has not been received yet.'],
        ['shift', isFilled(input.shift), 'REQUIRED', REQUIRED],
        ['inputWeight', isPositive(input.inputWeight), 'INVALID_WEIGHT', NOT_POSITIVE],
        ...PARTS.map((part): Check => [part, isZeroOrMore(input[part]), 'INVALID_WEIGHT', NEGATIVE]),
      ],
      translate,
    );
    if (errors.length > 0) return { status: 422, body: { errors } };

    const inputWeight = input.inputWeight as number;
    const parts = round(PARTS.reduce((total, part) => total + Number(input[part]), 0));
    if (parts > inputWeight) {
      return getConflict(
        'YIELD_TOO_HIGH',
        translate('The parts weigh {parts} kg, but only {total} kg entered the line.', { parts, total: inputWeight }),
      );
    }

    const record = { id: nextId('CT'), batchNumber, data: input, createdAt: new Date().toISOString() };
    getDb().cuttings.push(record);

    const message = translate('Yield of batch {batch}: {percentage}%.', {
      batch: batchNumber,
      percentage: Math.round((parts / inputWeight) * 100),
    });
    return { status: 201, body: { ...record, message } };
  },
};

// ---------------------------------------------------------------------------
// POST /api/dispatches
// ---------------------------------------------------------------------------
const createDispatch: Route = {
  method: 'POST',
  path: '/api/dispatches',
  handle: ({ body, query }) => {
    const translate = getTranslate(query.get('lang'));
    const input = asRecord(body);
    const batchNumber = input.batchNumber as string;

    const errors = getErrors(
      [
        ['batchNumber', isFilled(batchNumber), 'REQUIRED', REQUIRED],
        ['customerName', isFilled(input.customerName), 'REQUIRED', REQUIRED],
        ['truckPlate', isFilled(input.truckPlate), 'REQUIRED', REQUIRED],
        ['palletCount', isPositiveInteger(input.palletCount), 'INVALID_QUANTITY', NOT_POSITIVE_INTEGER],
        ['netWeight', isPositive(input.netWeight), 'INVALID_WEIGHT', NOT_POSITIVE],
        ['dispatchDate', isPastDate(input.dispatchDate), 'INVALID_DATE', FUTURE_DATE],
      ],
      translate,
    );
    if (errors.length > 0) return { status: 422, body: { errors } };

    if (!isBatchApproved(batchNumber)) {
      return getConflict(
        'BATCH_NOT_APPROVED',
        translate('Batch {batch} has no approved inspection, so it cannot leave the factory.', { batch: batchNumber }),
      );
    }
    // A batch can leave in several trucks, but never with more weight than it had when it arrived.
    const received = getReceivedWeight(batchNumber);
    const weight = input.netWeight as number;
    if (round(getDispatchedWeight(batchNumber) + weight) > received) {
      return getConflict(
        'WEIGHT_TOO_HIGH',
        translate('Batch {batch} came in with {received} kg and {dispatched} kg already left. {weight} kg is too much.', {
          batch: batchNumber,
          received,
          dispatched: getDispatchedWeight(batchNumber),
          weight,
        }),
      );
    }

    const record = { id: nextId('DP'), batchNumber, data: input, createdAt: new Date().toISOString() };
    getDb().dispatches.push(record);

    const dispatched = getDispatchedWeight(batchNumber);
    const message = translate('Batch {batch}: {received} kg came in, {dispatched} kg went out ({percentage}%).', {
      batch: batchNumber,
      received,
      dispatched,
      percentage: Math.round((dispatched / received) * 100),
    });
    return { status: 201, body: { ...record, message } };
  },
};

export const workflowRoutes: Route[] = [createBirdReception, createCutting, createDispatch];
