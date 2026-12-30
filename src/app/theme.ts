import { z } from 'zod';
import { getJson } from '../lib/getJson';
import { withClient } from '../lib/withClient';

const themeSchema = z.object({
  customerName: z.string(),
  logoUrl: z.string().startsWith('/'),
  iconUrl: z.string().startsWith('/'),
  // CSS variables from styles.css, by name.
  cssVariables: z.record(z.string().startsWith('--'), z.string()),
});

export type Theme = z.infer<typeof themeSchema>;

// Returns null when the customer has no theme.
export async function getTheme(): Promise<Theme | null> {
  return themeSchema.nullable().parse(await getJson(withClient('/api/theme'), 'Could not load the theme.'));
}
