import { afterEach, describe, expect, it, vi } from 'vitest';
import { formSchema } from './formSchema';
import { getDisplayValue, getInitialValues, toRequestBody } from './formValues';

const form = formSchema.parse({
  schemaVersion: 1,
  id: 'example',
  title: 'Example',
  endpoint: '/api/example',
  fields: [
    { name: 'quantity', type: 'number', label: 'Quantity', defaultValue: '100' },
    { name: 'date', type: 'date', label: 'Date', defaultValue: 'today' },
    { name: 'notes', type: 'text', label: 'Notes' },
    { name: 'signature', type: 'signature', label: 'Signature' },
  ],
});

afterEach(() => {
  vi.useRealTimers();
});

describe('getInitialValues', () => {
  it('uses the defaults and resolves "today" to the local date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 30));

    expect(getInitialValues(form)).toEqual({ quantity: '100', date: '2026-01-05', notes: '', signature: '' });
  });
});

describe('toRequestBody', () => {
  it('sends numbers as numbers', () => {
    const result = toRequestBody(form, { quantity: '50', date: '2026-01-05', notes: 'Urgent' });
    expect(result).toEqual({ quantity: 50, date: '2026-01-05', notes: 'Urgent' });
  });

  it('sends checkboxes as true or false', () => {
    const checkboxForm = formSchema.parse({
      ...form,
      fields: [
        { name: 'checked', type: 'checkbox', label: 'Checked' },
        { name: 'untouched', type: 'checkbox', label: 'Untouched' },
      ],
    });

    expect(toRequestBody(checkboxForm, { checked: 'true', untouched: '' })).toEqual({ checked: true, untouched: false });
  });

  it('leaves out empty and unsupported fields', () => {
    const result = toRequestBody(form, { quantity: '', date: '2026-01-05', notes: '', signature: 'x' });
    expect(result).toEqual({ date: '2026-01-05' });
  });
});

describe('getDisplayValue', () => {
  const { fields } = formSchema.parse({
    ...form,
    fields: [
      { name: 'result', type: 'select', label: 'Result', options: [{ value: 'APPROVED', label: 'Approved' }] },
      { name: 'date', type: 'date', label: 'Date' },
      { name: 'intact', type: 'checkbox', label: 'Intact' },
      { name: 'quantity', type: 'number', label: 'Quantity' },
    ],
  });

  it('shows each value as a person reads it', () => {
    const values = ['APPROVED', '2026-12-30', 'true', '100'];

    expect(fields.map((field, index) => getDisplayValue(field, values[index] ?? ''))).toEqual([
      'Approved',
      '30/12/2026',
      'Yes',
      '100',
    ]);
  });
});
