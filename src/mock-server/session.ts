// Who is signed in. It stands for the session cookie of a real backend, which the page could not read or change.
// It is kept in sessionStorage only to survive a page reload.

const SESSION_KEY = 'mock-server-session';

export function getSessionClient(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

export function startSession(client: string): void {
  sessionStorage.setItem(SESSION_KEY, client);
}

export function endSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
