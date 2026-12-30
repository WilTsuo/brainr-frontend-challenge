import { z } from 'zod';

const baseField = z.object({
  name: z.string().min(1),
  label: z.string(),
  required: z.boolean().default(false),
  defaultValue: z.string().optional(),
  // What the field means for the layout, never pixels or columns: the frontend decides how to show it.
  section: z.string().optional(),
  // A size that this frontend does not know is ignored.
  size: z.enum(['small', 'full']).optional().catch(undefined),
});

const textField = baseField.extend({ type: z.literal('text') });
const numberField = baseField.extend({
  type: z.literal('number'),
  // Limits that the browser checks before the form is sent.
  min: z.number().optional(),
  max: z.number().optional(),
});
const dateField = baseField.extend({ type: z.literal('date') });
const checkboxField = baseField.extend({ type: z.literal('checkbox') });

// Values that choosing an option gives to other fields of the form, by field name.
export const fillsSchema = z.record(z.string(), z.string()).optional();

const selectField = baseField.extend({
  type: z.literal('select'),
  options: z.array(z.object({ value: z.string(), label: z.string(), fills: fillsSchema })).optional(),
  optionsSource: z
    .object({ url: z.string().startsWith('/api/'), valueKey: z.string(), labelKey: z.string() })
    .optional(),
});

// Same data as a select, but the user can type to filter the options.
const searchSelectField = selectField.extend({ type: z.literal('search-select') });

const knownField = z.discriminatedUnion('type', [
  textField,
  numberField,
  dateField,
  checkboxField,
  selectField,
  searchSelectField,
]);

//! A field type this frontend does not know yet must not break the whole form.
const unsupportedField = baseField
  .extend({ type: z.string() })
  .transform(({ type, ...field }) => ({ ...field, type: 'unsupported' as const, originalType: type }));

export const formSchema = z.object({
  schemaVersion: z.number().int().min(1),
  id: z.string().min(1),
  title: z.string().min(1),
  endpoint: z.string().startsWith('/api/'),
  // Order matters: unsupportedField accepts any type, so it must come last.
  fields: z.array(z.union([knownField, unsupportedField])),
});

export type FormSchema = z.infer<typeof formSchema>;
export type FormField = FormSchema['fields'][number];

export const formListSchema = z.array(formSchema.pick({ id: true, title: true }));
export type FormSummary = z.infer<typeof formListSchema>[number];

// Keeps the form as it is and only takes the options of the other one, which are data and change often.
export function withNewOptions(form: FormSchema, newForm: FormSchema): FormSchema {
  const fields = form.fields.map((field) => {
    const newField = newForm.fields.find(({ name }) => name === field.name);
    return 'options' in field && newField && 'options' in newField ? { ...field, options: newField.options } : field;
  });
  return { ...form, fields };
}
