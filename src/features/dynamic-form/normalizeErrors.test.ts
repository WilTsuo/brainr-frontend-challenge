import { describe, expect, it } from 'vitest';
import { normalizeErrors } from './normalizeErrors';

describe('normalizeErrors', () => {
  it('reads errors sent as a list', () => {
    const body = {
      errors: [
        { field: 'quantity', code: 'INVALID_QUANTITY', message: 'Invalid quantity.' },
        { field: null, code: 'CONFLICT', message: 'The plan is locked.' },
      ],
    };

    expect(normalizeErrors(body)).toEqual({
      fieldErrors: { quantity: 'Invalid quantity.' },
      formError: 'The plan is locked.',
    });
  });

  it('reads errors sent as a map', () => {
    const body = {
      message: 'Validation failed',
      fieldErrors: { result: 'Invalid result.' },
    };
    expect(normalizeErrors(body)).toEqual({
      fieldErrors: { result: 'Invalid result.' },
      formError: null,
    });
  });

  it('shows the general message when no field has an error', () => {
    const body = {
      message: 'Already inspected today.',
      fieldErrors: {},
    };
    expect(normalizeErrors(body)).toEqual({
      fieldErrors: {},
      formError: 'Already inspected today.',
    });
  });

  it.each([null, 'oops', {}, { errors: [] }])('falls back to a generic message for %j', (body) => {
    expect(normalizeErrors(body)).toEqual({
      fieldErrors: {},
      formError: 'Unexpected error. Please try again.',
    });
  });
});
