import { z } from 'zod';
import { getJson } from '../lib/getJson';
import { withLanguage } from '../lib/withLanguage';

const clientSchema = z.object({
  id: z.string(),
  customerName: z.string(),
  description: z.string(),
  logoUrl: z.string().startsWith('/'),
  iconUrl: z.string().startsWith('/'),
  // CSS variables from styles.css, by name.
  cssVariables: z.record(z.string().startsWith('--'), z.string()),
  hasBatches: z.boolean(),
});

export type Client = z.infer<typeof clientSchema>;

export async function getClients(): Promise<Client[]> {
  return z.array(clientSchema).parse(await getJson(withLanguage('/api/clients'), 'Could not load the customers.'));
}

// Returns null when nobody is signed in.
export async function getSession(): Promise<Client | null> {
  const response = await fetch('/api/session');
  if (response.status === 401) return null;
  return clientSchema.parse(await response.json());
}

// There is no password: the backend is simulated in the browser, so it would not protect anything.
export async function signIn(clientId: string): Promise<Client> {
  const response = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId }),
  });
  return clientSchema.parse(await response.json());
}

export async function signOut(): Promise<void> {
  await fetch('/api/session', { method: 'DELETE' });
}
