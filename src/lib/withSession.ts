import { getLanguage } from './language';

// Tells the backend who the customer is and which language to answer in.
// It simulates the session: a real backend would know the customer from the login, never from the URL.
export function withSession(url: string): string {
  const session = new URLSearchParams({ lang: getLanguage() });
  const client = new URLSearchParams(window.location.search).get('client');
  if (client) session.set('client', client);
  return `${url}?${session}`;
}
