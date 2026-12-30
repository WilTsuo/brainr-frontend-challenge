import { getLanguage } from './language';

// Tells the backend which language to answer in.
export function withLanguage(url: string): string {
  return `${url}?lang=${getLanguage()}`;
}
