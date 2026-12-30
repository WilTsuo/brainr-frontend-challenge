import { describe, expect, it } from 'vitest';
import { formReducer, type FormState } from './formReducer';

const rejectedState: FormState = {
  values: { quantity: '-5', notes: 'Urgent' },
  fieldErrors: { quantity: 'Invalid quantity.', notes: 'Too long.' },
  formError: 'The plan is locked.',
  status: 'idle',
};

describe('formReducer', () => {
  it('clears only the error of the edited field', () => {
    const state = formReducer(rejectedState, { type: 'change', name: 'quantity', value: '50' });

    expect(state.values).toEqual({ quantity: '50', notes: 'Urgent' });
    expect(state.fieldErrors).toEqual({ notes: 'Too long.' });
  });

  it('clears the previous errors on submit', () => {
    const state = formReducer(rejectedState, { type: 'submit' });
    expect(state.fieldErrors).toEqual({});
    expect(state.formError).toBeNull();
    expect(state.status).toBe('saving');
  });

  it('keeps the typed values when the backend rejects them', () => {
    const state = formReducer(rejectedState, {
      type: 'failure',
      errors: { fieldErrors: { quantity: 'Too high.' }, formError: null },
    });
    expect(state.values).toEqual(rejectedState.values);
    expect(state.fieldErrors).toEqual({ quantity: 'Too high.' });
  });
});
