import { describe, expect, it } from 'vitest';
import { startSession } from '../session/session';

describe('GET /api/forms', () => {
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
});
