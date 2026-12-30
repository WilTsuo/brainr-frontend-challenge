import { describe, expect, it } from 'vitest';
import { startSession } from '../session/session';

describe('GET /api/forms', () => {
  it('lists the available forms', async () => {
    const response = await fetch('/api/forms');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: 'production-order', title: 'Production Order' },
      { id: 'quality-inspection', title: 'Quality Inspection' },
    ]);
  });

  it('returns the schema of a form', async () => {
    const response = await fetch('/api/forms/production-order');

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.fields.map((field: { name: string }) => field.name)).toEqual([
      'productCode',
      'quantity',
      'productionDate',
    ]);
  });

  it('puts the fields of the customer before the common ones', async () => {
    startSession('lusiaves');

    const body = await (await fetch('/api/forms/quality-inspection')).json();

    expect(body.fields.map((field: { name: string }) => field.name)).toEqual([
      'batchNumber',
      'coreTemperature',
      'isPackagingIntact',
      'productCode',
      'result',
      'inspectionDate',
    ]);
  });

  it('returns 404 for an unknown form', async () => {
    const response = await fetch('/api/forms/production-order-unknown');
    expect(response.status).toBe(404);
  });
});
