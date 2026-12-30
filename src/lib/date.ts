// The backend uses yyyy-mm-dd. People read dd/mm/yyyy, as is usual in Portugal.
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY_DATE = /^(\d{2})[-/.](\d{2})[-/.](\d{4})$/;

// Local date, because toISOString() uses UTC and can return the wrong day.
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value);
}

// Text that is not a complete date yet is returned as it is.
export function formatDate(value: string): string {
  return value.replace(ISO_DATE, '$3/$2/$1');
}

// Returns null when the text is not a real date, such as 31-02-2026.
export function parseDate(text: string): string | null {
  const match = DISPLAY_DATE.exec(text.trim());
  if (!match) return null;

  const [, day, month, year] = match;
  const isoDate = `${year}-${month}-${day}`;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return toIsoDate(date) === isoDate ? isoDate : null;
}

// The moment in the time zone of the browser, as dd/mm/yyyy hh:mm.
export function formatDateTime(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDate(toIsoDate(date))} ${hours}:${minutes}`;
}
