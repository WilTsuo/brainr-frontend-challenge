import { beforeEach, describe, expect, it } from 'vitest';
import { todayIso } from '../db';
import { startSession } from '../session/session';

beforeEach(() => {
  startSession('lusiaves');
});

async function post(path: string, body: unknown) {
  const response = await fetch(path, { method: 'POST', body: JSON.stringify(body) });
  return { status: response.status, body: await response.json() };
}

const batchNumber = 'L-001';
const order = { productCode: 'PRD-A', quantity: 100, productionDate: todayIso(), batchNumber };
const reception = {
  batchNumber,
  truckPlate: 'AA-00-BB',
  originFarm: 'FARM-01',
  birdType: 'ORGANIC',
  birdCount: 5000,
  averageWeight: 2.4,
  arrivalDate: todayIso(),
  areDocumentsChecked: true,
};
const inspection = { productCode: 'PRD-A', result: 'APPROVED', inspectionDate: todayIso(), batchNumber };
const dispatch = {
  batchNumber,
  customerName: 'Example Market',
  truckPlate: 'CC-11-DD',
  palletCount: 4,
  netWeight: 8000,
  dispatchDate: todayIso(),
};

describe('batch workflow', () => {
  it('takes a batch from the order to the dispatch', async () => {
    expect((await post('/api/production-orders', order)).status).toBe(201);
    expect((await post('/api/bird-receptions', reception)).status).toBe(201);
    expect((await post('/api/quality-inspections', inspection)).status).toBe(201);
    expect((await post('/api/dispatches', dispatch)).status).toBe(201);
  });

  it('does not receive a batch without a production order', async () => {
    const response = await post('/api/bird-receptions', reception);

    expect(response.status).toBe(422);
    expect(response.body.errors[0]).toMatchObject({ field: 'batchNumber', code: 'UNKNOWN_BATCH' });
  });

  it('does not receive a bird type that was not ordered', async () => {
    await post('/api/production-orders', { ...order, birdType: 'FREE_RANGE' });

    const response = await post('/api/bird-receptions', reception);

    expect(response.body.errors).toMatchObject([{ field: 'birdType', code: 'BIRD_TYPE_MISMATCH' }]);
  });

  it('does not inspect a batch that was not received', async () => {
    const response = await post('/api/quality-inspections', inspection);

    expect(response.status).toBe(400);
    expect(response.body.fieldErrors).toHaveProperty('batchNumber');
  });

  it('accepts a reception without the optional count, but not with a wrong one', async () => {
    await post('/api/production-orders', order);

    const wrong = await post('/api/bird-receptions', { ...reception, deadOnArrival: reception.birdCount + 1 });
    expect(wrong.status).toBe(422);
    expect(wrong.body.errors[0].field).toBe('deadOnArrival');

    expect((await post('/api/bird-receptions', reception)).status).toBe(201);
  });

  it('does not dispatch a rejected batch', async () => {
    await post('/api/production-orders', order);
    await post('/api/bird-receptions', reception);
    await post('/api/quality-inspections', { ...inspection, result: 'REJECTED' });

    const response = await post('/api/dispatches', dispatch);

    expect(response.status).toBe(409);
    expect(response.body.errors[0]).toMatchObject({ field: null, code: 'BATCH_NOT_APPROVED' });
  });
});

describe('cutting', () => {
  it('tells the yield, and rejects parts that weigh more than what entered', async () => {
    const cutting = { batchNumber: 'L-104', shift: 'NIGHT', inputWeight: 1000 };
    const parts = { breastWeight: 300, thighWeight: 250, wingWeight: 100, filletWeight: 50.5 };

    const saved = await post('/api/cuttings', { ...cutting, ...parts });
    expect(saved.body.message).toBe('Yield of batch L-104: 70%.');

    const tooHeavy = await post('/api/cuttings', { ...cutting, ...parts, breastWeight: 900 });
    expect(tooHeavy.status).toBe(409);
    expect(tooHeavy.body.errors[0]).toMatchObject({ field: null, code: 'YIELD_TOO_HIGH' });
  });
});

describe('weight of a batch', () => {
  it('adds up the weight that leaves and never lets out more than what came in', async () => {
    await post('/api/production-orders', order);
    // 5000 birds of 2.4 kg are 12000 kg.
    expect((await post('/api/bird-receptions', reception)).body.message).toBe('Batch L-001: 12000 kg came in.');
    await post('/api/quality-inspections', inspection);

    await post('/api/dispatches', dispatch);
    const tooMuch = await post('/api/dispatches', { ...dispatch, netWeight: 4000.5 });
    expect(tooMuch.status).toBe(409);
    expect(tooMuch.body.errors[0]).toMatchObject({ field: null, code: 'WEIGHT_TOO_HIGH' });

    const second = await post('/api/dispatches', { ...dispatch, netWeight: 1000 });
    expect(second.body.message).toBe('Batch L-001: 12000 kg came in, 9000 kg went out (75%).');
  });
});
