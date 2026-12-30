import type { SavedRecord } from '../api/formApi';
import type { FormErrors } from '../api/normalizeErrors';

export interface FormState extends FormErrors {
  values: Record<string, string>;
  status: 'idle' | 'saving' | 'saved';
  saved?: SavedRecord;
}

export type FormAction =
  | { type: 'change'; name: string; value: string }
  | { type: 'submit' }
  | { type: 'success'; saved?: SavedRecord }
  | { type: 'failure'; errors: FormErrors };

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'change': {
      // The old error no longer applies once the user edits the field.
      const fieldErrors = { ...state.fieldErrors };
      delete fieldErrors[action.name];
      return {
        ...state,
        values: { ...state.values, [action.name]: action.value },
        fieldErrors,
        formError: null,
        status: 'idle',
      };
    }
    case 'submit':
      return { ...state, fieldErrors: {}, formError: null, status: 'saving' };
    case 'success':
      return { ...state, status: 'saved', saved: action.saved };
    case 'failure':
      return { ...state, ...action.errors, status: 'idle' };
  }
}
