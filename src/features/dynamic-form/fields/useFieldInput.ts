import { useId } from 'react';
import type { FieldProps } from './props';

// What every input needs: its value, its state and the link to its label and error message.
export function useFieldInput({ field, value, error, isDisabled }: FieldProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  return {
    layoutProps: { label: field.label, isRequired: field.required, inputId, error, errorId },
    inputProps: {
      id: inputId,
      value,
      required: field.required,
      disabled: isDisabled,
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? errorId : undefined,
    },
  };
}
