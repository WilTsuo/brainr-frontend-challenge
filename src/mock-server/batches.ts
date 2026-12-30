// The state of every batch of the customer that is signed in.
// The contract is documented in docs/api.md.

import { clients } from './clients';
import { getDb } from './db';
import type { Route } from './routes';
import { getSessionClient } from './session';
import { getTranslate } from './translations';
import { getDispatchedWeight, getReceivedWeight, isBatchApproved, isBatchReceived } from './workflow';

const STAGES = [
  { id: 'ORDERED', label: 'Ordered', progress: 1 },
  { id: 'RECEIVED', label: 'Received', progress: 2 },
  { id: 'REJECTED', label: 'Rejected', progress: 3 },
  { id: 'APPROVED', label: 'Approved', progress: 3 },
  { id: 'DISPATCHED', label: 'Dispatched', progress: 4 },
];

type StageId = 'ORDERED' | 'RECEIVED' | 'REJECTED' | 'APPROVED' | 'DISPATCHED';

function getStageId(batchNumber: unknown): StageId {
  if (getDispatchedWeight(batchNumber) > 0) return 'DISPATCHED';
  if (isBatchApproved(batchNumber)) return 'APPROVED';
  if (getDb().qualityInspections.some(({ customFields }) => customFields.batchNumber === batchNumber)) return 'REJECTED';
  return isBatchReceived(batchNumber) ? 'RECEIVED' : 'ORDERED';
}

export const listBatches: Route = {
  method: 'GET',
  path: '/api/batches',
  handle: ({ query }) => {
    if (!clients.find(({ id }) => id === getSessionClient())?.hasBatches) {
      return { status: 403, body: { message: 'This customer does not follow batches.' } };
    }
    const translate = getTranslate(query.get('lang'));
    const batches = getDb()
      .productionOrders.map(({ customFields }) => customFields.batchNumber)
      .filter((batchNumber): batchNumber is string => typeof batchNumber === 'string')
      .map((batchNumber) => ({
        batchNumber,
        stageId: getStageId(batchNumber),
        receivedWeight: getReceivedWeight(batchNumber),
        dispatchedWeight: getDispatchedWeight(batchNumber),
      }))
      // The newest first.
      .reverse();

    const stages = STAGES.map((stage) => ({
      ...stage,
      label: translate(stage.label),
      count: batches.filter(({ stageId }) => stageId === stage.id).length,
    }));
    return { status: 200, body: { stages, batches } };
  },
};
