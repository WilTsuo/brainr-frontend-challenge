import { describe, expect, it } from 'vitest';
import { startSession } from '../session/session';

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

  it.each([
    ['reception', ['L-105']],
    ['cutting', ['L-104 (12480 kg)', 'L-103 (4200 kg)', 'L-102 (6600 kg)', 'L-101 (2800 kg)']],
    ['inspection', ['L-104 (12480 kg)', 'L-103 (4200 kg)']],
    ['dispatch', ['L-102 (6600 kg)', 'L-101 (2800 kg)']],
  ])('offers only the batches that are ready for %s', async (step, labels) => {
    startSession('lusiaves');

    const options: { label: string }[] = await (await fetch(`/api/batch-options?step=${step}`)).json();

    expect(options.map(({ label }) => label)).toEqual(labels);
  });

  it('says what is already known about each batch', async () => {
    startSession('lusiaves');

    const options = await (await fetch('/api/batch-options?step=dispatch')).json();

    expect(options[1].fills).toEqual({
      productCode: 'PRD-A',
      birdType: 'FREE_RANGE',
      customerName: 'Example Market',
      inputWeight: '2800',
      netWeight: '2800',
    });
  });

  it('is only for the customers that follow batches', async () => {
    expect((await fetch('/api/batches')).status).toBe(403);
  });
});
