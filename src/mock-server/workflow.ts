// Rules that keep the steps of a batch in order: order, reception, inspection and dispatch.
// The contract is documented in docs/api.md.

import { db, nextId, todayIso } from './db';
import type { MockResponse, Route } from './routes';
import { getTranslate, type Translate } from './translations';
import { asRecord, ISO_DATE } from './validation';

export function isBatchOrdered(batchNumber: unknown): boolean {
  return db.productionOrders.some((order) => order.customFields.batchNumber === batchNumber);
}

export function isBatchReceived(batchNumber: unknown): boolean {
  return db.birdReceptions.some((reception) => reception.batchNumber === batchNumber);
}

function isBatchApproved(batchNumber: unknown): boolean {
  return db.qualityInspections.some(
    (inspection) => inspection.customFields.batchNumber === batchNumber && inspection.result === 'APPROVED',
  );
}

// A customer may not choose the bird type in the order, and then any type is accepted.
function isOrderedBirdType(batchNumber: unknown, birdType: unknown): boolean {
  const order = db.productionOrders.find((candidate) => candidate.customFields.batchNumber === batchNumber);
  const orderedType = order?.customFields.birdType;
  return orderedType === undefined || orderedType === birdType;
}

const isFilled = (value: unknown) => typeof value === 'string' && value.trim() !== '';
const isPositive = (value: unknown) => typeof value === 'number' && value > 0;
const isPositiveInteger = (value: unknown) => isPositive(value) && Number.isInteger(value);
const isPastDate = (value: unknown) => typeof value === 'string' && ISO_DATE.test(value) && value <= todayIso();

const REQUIRED = 'This field is required.';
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
    db.birdReceptions.push(record);
    return { status: 201, body: record };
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
        ['customerOrder', isFilled(input.customerOrder), 'REQUIRED', REQUIRED],
        ['truckPlate', isFilled(input.truckPlate), 'REQUIRED', REQUIRED],
        ['palletCount', isPositiveInteger(input.palletCount), 'INVALID_QUANTITY', NOT_POSITIVE_INTEGER],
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
    if (db.dispatches.some((dispatch) => dispatch.batchNumber === batchNumber)) {
      return getConflict('DUPLICATE_DISPATCH', translate('Batch {batch} was already dispatched.', { batch: batchNumber }));
    }

    const record = { id: nextId('DP'), batchNumber, data: input, createdAt: new Date().toISOString() };
    db.dispatches.push(record);
    return { status: 201, body: record };
  },
};

export const workflowRoutes: Route[] = [createBirdReception, createDispatch];
