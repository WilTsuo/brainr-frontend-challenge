import { useId } from 'react';
import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';

export function SelectField({ field, value, error, isDisabled, onChange }: FieldProps) {
  const errorId = useId();
  const options = field.type === 'select' ? (field.options ?? []) : [];

  return (
    <FieldLayout label={field.label} error={error} errorId={errorId}>
      <select
        value={value}
        required={field.required}
        disabled={isDisabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select…</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldLayout>
  );
}
