import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, parseDate } from './date';

describe('formatDate', () => {
  it('shows the day first', () => {
    expect(formatDate('2026-12-30')).toBe('30/12/2026');
  });

  it('keeps text that is not a complete date', () => {
    expect(formatDate('30/12/20')).toBe('30/12/20');
  });
});

describe('parseDate', () => {
  it.each(['30-12-2026', '30/12/2026', '30.12.2026'])('reads %s', (text) => {
    expect(parseDate(text)).toBe('2026-12-30');
  });

  it.each(['31-02-2026', '12-30-2026', '30-12-26', ''])('rejects "%s"', (text) => {
    expect(parseDate(text)).toBeNull();
  });
});

describe('formatDateTime', () => {
  it('shows the local time after the date', () => {
    expect(formatDateTime(new Date(2026, 11, 30, 9, 5).toISOString())).toBe('30/12/2026 09:05');
  });
});
