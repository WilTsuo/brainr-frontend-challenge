// Reads JSON from the backend. The result is unknown, so the caller has to validate it.
export async function getJson(url: string, errorMessage: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(errorMessage);
  }
  return response.json();
}
