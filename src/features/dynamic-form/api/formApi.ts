import { formSchema, type FormSchema } from '../formSchema';
import { toRequestBody } from '../formValues';
import { normalizeErrors, type FormErrors } from './normalizeErrors';

export async function getForm(id: string): Promise<FormSchema> {
  const response = await fetch(`/api/forms/${id}`);
  if (!response.ok) {
    throw new Error(`Could not load form "${id}".`);
  }
  return formSchema.parse(await response.json());
}

// Returns the errors to show, or null when the form was saved.
export async function submitForm(form: FormSchema, values: Record<string, string>): Promise<FormErrors | null> {
  try {
    const response = await fetch(form.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toRequestBody(form, values)),
    });

    if (response.ok) {
      return null;
    }
    return normalizeErrors(await response.json());
  } catch {
    // The request never got an answer, or the answer was not JSON.
    return { fieldErrors: {}, formError: 'Could not reach the server. Please try again.' };
  }
}
