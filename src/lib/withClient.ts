// Simulates the signed-in customer. A real backend would know it from the session.
export function withClient(url: string): string {
  const client = new URLSearchParams(window.location.search).get('client');
  return client ? `${url}?client=${encodeURIComponent(client)}` : url;
}
