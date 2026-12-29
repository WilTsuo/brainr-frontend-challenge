import { useId } from 'react';
import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';

export function DateField({ field, value, error, isDisabled, onChange }: FieldProps) {
  const errorId = useId();

  return (
    <FieldLayout label={field.label} error={error} errorId={errorId}>
      <input
        type="date"
        value={value}
        required={field.required}
        disabled={isDisabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldLayout>
  );
}
