import type { SavedRecord } from '../api/formApi';
import type { FormErrors } from '../api/normalizeErrors';

export interface FormState extends FormErrors {
  values: Record<string, string>;
  status: 'idle' | 'saving' | 'saved';
  saved?: SavedRecord;
}

export type FormAction =
  // fills: values for other fields, when the user chooses an option that brings them.
  | { type: 'change'; name: string; value: string; fills?: Record<string, string> }
  | { type: 'submit' }
  | { type: 'success'; saved?: SavedRecord }
  | { type: 'reset'; values: Record<string, string> }
  | { type: 'dismissError' }
  | { type: 'failure'; errors: FormErrors };

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'change': {
      const changes = { ...getKnownFills(state, action.fills), [action.name]: action.value };
      // The old errors no longer apply once the fields change.
      const fieldErrors = { ...state.fieldErrors };
      for (const name of Object.keys(changes)) delete fieldErrors[name];
      return {
        ...state,
        values: { ...state.values, ...changes },
        fieldErrors,
        formError: null,
        status: 'idle',
      };
    }
    case 'submit':
      return { ...state, fieldErrors: {}, formError: null, status: 'saving' };
    case 'success':
      return { ...state, status: 'saved', saved: action.saved };
    case 'reset':
      return { values: action.values, fieldErrors: {}, formError: null, status: 'idle' };
    case 'dismissError':
      return { ...state, formError: null };
    case 'failure':
      return { ...state, ...action.errors, status: 'idle' };
  }
}

// An option can bring values for fields that this form does not have.
function getKnownFills({ values }: FormState, fills: Record<string, string> = {}): Record<string, string> {
  return Object.fromEntries(Object.entries(fills).filter(([name]) => name in values));
}
