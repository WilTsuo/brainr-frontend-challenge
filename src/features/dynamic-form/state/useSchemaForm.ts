import { useReducer } from 'react';
import { submitForm } from '../api/formApi';
import { formReducer } from './formReducer';
import type { FormSchema } from '../schema/formSchema';
import { getInitialValues } from '../schema/formValues';

export function useSchemaForm(form: FormSchema) {
  const [state, dispatch] = useReducer(formReducer, {
    values: getInitialValues(form),
    fieldErrors: {},
    formError: null,
    status: 'idle',
  });

  function changeField(name: string, value: string) {
    const field = form.fields.find((candidate) => candidate.name === name);
    const options = field && 'options' in field ? field.options : undefined;
    const fills = options?.find((option) => option.value === value)?.fills;
    dispatch({ type: 'change', name, value, fills });
  }

  async function submit() {
    dispatch({ type: 'submit' });
    const { errors, saved } = await submitForm(form, state.values);
    if (errors) {
      dispatch({ type: 'failure', errors });
    } else {
      dispatch({ type: 'success', saved });
    }
  }

  // After a save, the form is ready for the next record.
  function reset() {
    dispatch({ type: 'reset', values: getInitialValues(form) });
  }

  function dismissError() {
    dispatch({ type: 'dismissError' });
  }

  return { state, changeField, submit, reset, dismissError };
}
