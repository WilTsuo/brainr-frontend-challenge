import { z } from 'zod';
import { getJson } from '../../../lib/getJson';
import { withClient } from '../../../lib/withClient';
import { formListSchema, formSchema, type FormField, type FormSchema, type FormSummary } from '../schema/formSchema';
import { toRequestBody } from '../schema/formValues';
import { moveHiddenErrors, normalizeErrors, type FormErrors } from './normalizeErrors';

export async function getFormList(): Promise<FormSummary[]> {
  return formListSchema.parse(await getJson('/api/forms', 'Could not load the list of forms.'));
}

export async function getForm(id: string): Promise<FormSchema> {
  const form = formSchema.parse(await getJson(withClient(`/api/forms/${id}`), `Could not load form "${id}".`));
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
    const visibleFields = form.fields.filter((field) => field.type !== 'unsupported').map((field) => field.name);
    return moveHiddenErrors(normalizeErrors(await response.json()), visibleFields);
  } catch {
    // The request never got an answer, or the answer was not JSON.
    return { fieldErrors: {}, formError: 'Could not reach the server. Please try again.' };
  }
}

const optionItems = z.array(z.record(z.string(), z.unknown()));

// Turns optionsSource into options, so the fields never need to fetch.
async function loadOptions(field: FormField): Promise<FormField> {
  if (!('optionsSource' in field) || !field.optionsSource) return field;

  const { url, valueKey, labelKey } = field.optionsSource;
  const items = optionItems.parse(await getJson(url, `Could not load the options of "${field.label}".`));
  return { ...field, options: items.map((item) => ({ value: String(item[valueKey]), label: String(item[labelKey]) })) };
}
