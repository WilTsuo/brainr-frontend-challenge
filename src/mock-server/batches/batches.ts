// The state of every batch of the customer that is signed in.
// The contract is documented in docs/api.md.

import { clients } from '../session/clients';
import { getDb } from '../db';
import type { Route } from '../routes';
import { getSessionClient } from '../session/session';
import { getTranslate, type Translate } from '../forms/translations';
import { getDispatchedWeight, getReceivedWeight, isBatchApproved, isBatchReceived, round } from './workflow';

const STAGES = [
  { id: 'ORDERED', label: 'Ordered', progress: 1 },
  { id: 'RECEIVED', label: 'Received', progress: 2 },
  { id: 'REJECTED', label: 'Rejected', progress: 3 },
  { id: 'APPROVED', label: 'Approved', progress: 3 },
  { id: 'DISPATCHED', label: 'Dispatched', progress: 4 },
];

// The newest first.
function getBatchNumbers(): string[] {
  return getDb()
    .productionOrders.map(({ customFields }) => customFields.batchNumber)
    .filter((batchNumber): batchNumber is string => typeof batchNumber === 'string')
    .reverse();
}

type StageId = 'ORDERED' | 'RECEIVED' | 'REJECTED' | 'APPROVED' | 'DISPATCHED';

function getStageId(batchNumber: unknown): StageId {
  if (getDispatchedWeight(batchNumber) > 0) return 'DISPATCHED';
  if (isBatchApproved(batchNumber)) return 'APPROVED';
  if (getDb().qualityInspections.some(({ customFields }) => customFields.batchNumber === batchNumber)) return 'REJECTED';
  return isBatchReceived(batchNumber) ? 'RECEIVED' : 'ORDERED';
}

// Everything that happened to a batch, in order.
function getSteps(batchNumber: string, translate: Translate) {
  const { productionOrders, birdReceptions, cuttings, qualityInspections, dispatches } = getDb();
  const isOrderOfBatch = (record: { customFields: Record<string, unknown> }) =>
    record.customFields.batchNumber === batchNumber;
  const isStepOfBatch = (record: { batchNumber: string }) => record.batchNumber === batchNumber;

  return [
    ...productionOrders.filter(isOrderOfBatch).map(({ id, createdAt }) => ({ id, label: 'Ordered', createdAt, detail: '' })),
    ...birdReceptions
      .filter(isStepOfBatch)
      .map(({ id, createdAt }) => ({ id, label: 'Received', createdAt, detail: `${getReceivedWeight(batchNumber)} kg` })),
    ...cuttings
      .filter(isStepOfBatch)
      .map(({ id, createdAt, data }) => ({ id, label: 'Cut', createdAt, detail: `${Number(data.inputWeight)} kg` })),
    ...qualityInspections.filter(isOrderOfBatch).map(({ id, createdAt, result }) => ({
      id,
      label: 'Inspected',
      createdAt,
      detail: translate(result === 'APPROVED' ? 'Approved' : 'Rejected'),
    })),
    ...dispatches
      .filter(isStepOfBatch)
      .map(({ id, createdAt, data }) => ({ id, label: 'Dispatched', createdAt, detail: `${Number(data.netWeight)} kg` })),
  ]
    .map((step) => ({ ...step, label: translate(step.label) }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export const listBatches: Route = {
  method: 'GET',
  path: '/api/batches',
  handle: ({ query }) => {
    if (!clients.find(({ id }) => id === getSessionClient())?.hasBatches) {
      return { status: 403, body: { message: 'This customer does not follow batches.' } };
    }
    const translate = getTranslate(query.get('lang'));
    const batches = getBatchNumbers().map((batchNumber) => ({
      batchNumber,
      stageId: getStageId(batchNumber),
      receivedWeight: getReceivedWeight(batchNumber),
      dispatchedWeight: getDispatchedWeight(batchNumber),
      steps: getSteps(batchNumber, translate),
    }));

    const stages = STAGES.map((stage) => ({
      ...stage,
      label: translate(stage.label),
      count: batches.filter(({ stageId }) => stageId === stage.id).length,
    }));
    return { status: 200, body: { stages, batches } };
  },
};

const isFullyDispatched = (batchNumber: string) => getDispatchedWeight(batchNumber) >= getReceivedWeight(batchNumber);

// Which batches are ready for each step. The step checks it again when it is saved.
const READY_FOR: Record<string, (batchNumber: string) => boolean> = {
  reception: (batchNumber) => !isBatchReceived(batchNumber),
  cutting: (batchNumber) => isBatchReceived(batchNumber) && !isFullyDispatched(batchNumber),
  inspection: (batchNumber) => isBatchReceived(batchNumber) && !isBatchApproved(batchNumber),
  dispatch: (batchNumber) => isBatchApproved(batchNumber) && !isFullyDispatched(batchNumber),
};

// What is already known about a batch, by the name of the field in the forms. Each form uses the ones it has.
function getFills(batchNumber: string, remaining: number): Record<string, string> {
  const order = getDb().productionOrders.find(({ customFields }) => customFields.batchNumber === batchNumber);
  const { birdType, customerName } = order?.customFields ?? {};
  return {
    ...(order && { productCode: order.productCode }),
    // Empty when the order does not have it, so the one of another batch does not stay in the form.
    birdType: typeof birdType === 'string' ? birdType : '',
    ...(typeof customerName === 'string' && { customerName }),
    ...(remaining > 0 && { inputWeight: String(remaining), netWeight: String(remaining) }),
  };
}

export const listBatchOptions: Route = {
  method: 'GET',
  path: '/api/batch-options',
  handle: ({ query }) => {
    const isReady = READY_FOR[query.get('step') ?? ''];
    if (!isReady) return { status: 400, body: { message: 'Unknown step.' } };

    const options = getBatchNumbers()
      .filter(isReady)
      .map((batchNumber) => {
        const remaining = round(getReceivedWeight(batchNumber) - getDispatchedWeight(batchNumber));
        const label = remaining > 0 ? `${batchNumber} (${remaining} kg)` : batchNumber;
        return { batchNumber, label, fills: getFills(batchNumber, remaining) };
      });
    return { status: 200, body: options };
  },
};
