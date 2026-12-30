import { describe, expect, it } from 'vitest';
import { todayIso } from '../db';

const post = (path: string, body: unknown) => fetch(path, { method: 'POST', body: JSON.stringify(body) });
const signIn = (clientId: string) => post('/api/session', { clientId });

async function getFormIds(url = '/api/forms'): Promise<string[]> {
  return ((await (await fetch(url)).json()) as { id: string }[]).map((form) => form.id);
}

const order = { productCode: 'PRD-A', quantity: 100, productionDate: todayIso(), batchNumber: 'L-001' };

describe('access of each customer', () => {
  it('gives nothing to who is not signed in', async () => {
    await fetch('/api/session', { method: 'DELETE' });

    expect((await fetch('/api/forms')).status).toBe(401);
    expect((await fetch('/api/forms/production-order')).status).toBe(401);
    expect((await post('/api/production-orders', order)).status).toBe(401);
  });

  it('gives each customer its own screens', async () => {
    expect(await getFormIds()).toEqual(['production-order', 'quality-inspection']);
    expect((await fetch('/api/forms/dispatch')).status).toBe(404);

    await signIn('lusiaves');
    expect(await getFormIds()).toEqual([
      'production-order',
      'bird-reception',
      'cutting',
      'quality-inspection',
      'dispatch',
    ]);

    await signIn('campoaves');
    expect(await getFormIds()).not.toContain('cutting');
    expect((await fetch('/api/forms/cutting')).status).toBe(404);
    expect((await post('/api/cuttings', {})).status).toBe(403);
  });

  it('ignores a customer sent in the URL', async () => {
    expect(await getFormIds('/api/forms?client=lusiaves')).toEqual(['production-order', 'quality-inspection']);
  });

  it('does not save a form that the customer does not have', async () => {
    expect((await post('/api/dispatches', {})).status).toBe(403);
  });

  it('keeps the data of each customer apart', async () => {
    await signIn('lusiaves');
    expect((await post('/api/production-orders', order)).status).toBe(201);
    expect((await post('/api/production-orders', order)).status).toBe(422);

    await signIn('campoaves');
    expect((await post('/api/production-orders', order)).status).toBe(201);
  });

  it('does not sign in to a customer that does not exist', async () => {
    expect((await signIn('unknown')).status).toBe(404);
  });
});
