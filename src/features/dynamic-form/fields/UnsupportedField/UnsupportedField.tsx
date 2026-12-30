import type { FieldProps } from '../props';
import './UnsupportedField.scss';

export function UnsupportedField({ field }: FieldProps) {
  return (
    <p className="field-unsupported">
      {field.label}: this field cannot be displayed.
      {field.required && ' It is required, so this form cannot be saved.'}
    </p>
  );
}
