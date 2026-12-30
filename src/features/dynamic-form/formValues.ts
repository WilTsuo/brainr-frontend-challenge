import type { FormField, FormSchema } from './formSchema';

export function getInitialValues(form: FormSchema): Record<string, string> {
  return Object.fromEntries(form.fields.map((field) => [field.name, getInitialValue(field)]));
}

export function toRequestBody(form: FormSchema, values: Record<string, string>): Record<string, string | number> {
  const body: Record<string, string | number> = {};
  for (const field of form.fields) {
    const value = values[field.name] ?? '';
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
    return today();
  }
  return field.defaultValue ?? '';
}

// Local date, because toISOString() uses UTC and can return the wrong day.
function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
