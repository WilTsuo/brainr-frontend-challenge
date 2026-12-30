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
    dispatch({ type: 'change', name, value });
  }

  async function submit() {
    dispatch({ type: 'submit' });
    const { errors, message } = await submitForm(form, state.values);
    if (errors) {
      dispatch({ type: 'failure', errors });
    } else {
      dispatch({ type: 'success', message });
    }
  }

  return { state, changeField, submit };
}
