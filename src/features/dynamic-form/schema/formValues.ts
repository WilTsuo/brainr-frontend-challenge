import { toIsoDate } from '../../../lib/date';
import type { FormField, FormSchema } from './formSchema';

type RequestBody = Record<string, string | number | boolean>;

export function getInitialValues(form: FormSchema): Record<string, string> {
  return Object.fromEntries(form.fields.map((field) => [field.name, getInitialValue(field)]));
}

export function toRequestBody(form: FormSchema, values: Record<string, string>): RequestBody {
  const body: RequestBody = {};
  for (const field of form.fields) {
    const value = values[field.name] ?? '';
    if (field.type === 'checkbox') {
      body[field.name] = value === 'true';
      continue;
    }
    // Number('') is 0, so an empty field must be left out instead of converted.
    if (field.type === 'unsupported' || value === '') continue;

    if (field.type === 'number') {
      body[field.name] = Number(value);
    } else {
      body[field.name] = value;
    }
  }
  return body;
}

function getInitialValue(field: FormField): string {
  if (field.type === 'date' && field.defaultValue === 'today') {
    return toIsoDate(new Date());
  }
  return field.defaultValue ?? '';
}
