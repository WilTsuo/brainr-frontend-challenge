import { z } from 'zod';
import { getJson } from '../../../lib/getJson';
import { getText } from '../../../lib/texts';
import { withLanguage } from '../../../lib/withLanguage';
import { formListSchema, formSchema, type FormField, type FormSchema, type FormSummary } from '../schema/formSchema';
import { toRequestBody } from '../schema/formValues';
import { moveHiddenErrors, normalizeErrors, type FormErrors } from './normalizeErrors';

export async function getFormList(): Promise<FormSummary[]> {
  return formListSchema.parse(await getJson(withLanguage('/api/forms'), 'Could not load the list of forms.'));
}

export async function getForm(id: string): Promise<FormSchema> {
  const form = formSchema.parse(await getJson(withLanguage(`/api/forms/${id}`), `Could not load form "${id}".`));
  return { ...form, fields: await Promise.all(form.fields.map(loadOptions)) };
}

// The backend can explain what was saved. Not every endpoint does.
const savedBody = z.object({ message: z.string() });

export interface SubmitResult {
  errors?: FormErrors;
  message?: string;
}

// The form was saved when there are no errors.
export async function submitForm(form: FormSchema, values: Record<string, string>): Promise<SubmitResult> {
  try {
    const response = await fetch(withLanguage(form.endpoint), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toRequestBody(form, values)),
    });
    // An answer without JSON still says whether the form was saved.
    const body: unknown = await response.json().catch(() => null);

    if (response.ok) {
      return { message: savedBody.safeParse(body).data?.message };
    }
    const visibleFields = form.fields.filter((field) => field.type !== 'unsupported').map((field) => field.name);
    return { errors: moveHiddenErrors(normalizeErrors(body), visibleFields) };
  } catch {
    // The request never got an answer.
    return { errors: { fieldErrors: {}, formError: getText('serverNotReached') } };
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
