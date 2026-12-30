export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}
