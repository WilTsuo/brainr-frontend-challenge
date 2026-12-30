import { describe, expect, it } from 'vitest';
import { startSession } from './session';

const getBatches = async () => (await fetch('/api/batches')).json();

describe('GET /api/batches', () => {
  it('tells the stage and the weight of each batch', async () => {
    startSession('campoaves');

    const { batches, stages } = await getBatches();

    expect(batches).toMatchObject([
      { batchNumber: 'L-105', stageId: 'ORDERED', receivedWeight: 0, dispatchedWeight: 0 },
      { batchNumber: 'L-104', stageId: 'RECEIVED', receivedWeight: 12480, dispatchedWeight: 0 },
      { batchNumber: 'L-103', stageId: 'REJECTED', receivedWeight: 4200, dispatchedWeight: 0 },
      { batchNumber: 'L-102', stageId: 'APPROVED', receivedWeight: 6600, dispatchedWeight: 0 },
      { batchNumber: 'L-101', stageId: 'DISPATCHED', receivedWeight: 10000, dispatchedWeight: 7200 },
    ]);
    expect(stages.map((stage: { count: number }) => stage.count)).toEqual([1, 1, 1, 1, 1]);
  });

  it('tells every step that a batch went through, in order', async () => {
    startSession('lusiaves');

    const { batches } = await getBatches();
    const steps = batches.find(({ batchNumber }: { batchNumber: string }) => batchNumber === 'L-101').steps;

    expect(steps.map(({ label, detail }: { label: string; detail: string }) => [label, detail])).toEqual([
      ['Ordered', ''],
      ['Received', '10000 kg'],
      ['Inspected', 'Approved'],
      ['Dispatched', '7200 kg'],
    ]);
  });

  it('is only for the customers that follow batches', async () => {
    expect((await fetch('/api/batches')).status).toBe(403);
  });
});
