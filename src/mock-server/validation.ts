export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// Used by the form definition and by the rule, so they never disagree.
export const MAX_PLANT_CAPACITY = 5000;

export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}
