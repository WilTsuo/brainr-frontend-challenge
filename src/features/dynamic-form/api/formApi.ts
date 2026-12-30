import { z } from 'zod';
import { formSchema, type FormSchema, type FormField } from '../formSchema';
import { toRequestBody } from '../formValues';
import { normalizeErrors, type FormErrors } from './normalizeErrors';

export async function getForm(id: string): Promise<FormSchema> {
  const response = await fetch(`/api/forms/${id}`);
  if (!response.ok) {
    throw new Error(`Could not load form "${id}".`);
  }
  const form = formSchema.parse(await response.json());
  return { ...form, fields: await Promise.all(form.fields.map(loadOptions)) };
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

const optionItems = z.array(z.record(z.string(), z.unknown()));

// Turns optionsSource into options, so the fields never need to fetch.
async function loadOptions(field: FormField): Promise<FormField> {
  if (field.type !== 'select' || !field.optionsSource) return field;

  const { url, valueKey, labelKey } = field.optionsSource;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load the options of "${field.label}".`);
  }
  const items = optionItems.parse(await response.json());
  return { ...field, options: items.map((item) => ({ value: String(item[valueKey]), label: String(item[labelKey]) })) };
}
