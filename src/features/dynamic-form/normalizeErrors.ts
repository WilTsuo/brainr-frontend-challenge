import { z } from 'zod';

export interface FormErrors {
  fieldErrors: Record<string, string>;
  formError: string | null;
}

// { errors: [{ field, message }] }
const errorList = z.object({
  errors: z.array(z.object({ field: z.string().nullable(), message: z.string() })).min(1),
});

// { message, fieldErrors? }
const errorMap = z.object({
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).optional(),
});

// The backend has two error formats. This is the only place that knows about them.
export function normalizeErrors(body: unknown): FormErrors {
  const list = errorList.safeParse(body);
  if (list.success) return fromErrorList(list.data);

  const map = errorMap.safeParse(body);
  if (map.success) return fromErrorMap(map.data);

  return { fieldErrors: {}, formError: 'Unexpected error. Please try again.' };
}

function fromErrorList({ errors }: z.infer<typeof errorList>): FormErrors {
  const result: FormErrors = { fieldErrors: {}, formError: null };
  for (const { field, message } of errors) {
    if (field === null) {
      result.formError = message;
    } else {
      result.fieldErrors[field] = message;
    }
  }
  return result;
}

function fromErrorMap({ message, fieldErrors = {} }: z.infer<typeof errorMap>): FormErrors {
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  // The general message ("Validation failed") adds nothing once the fields show their own.
  return { fieldErrors, formError: hasFieldErrors ? null : message };
}
