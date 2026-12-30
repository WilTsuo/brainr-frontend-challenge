import { getText } from '../../../../lib/texts';
import type { FieldProps } from '../props';
import './UnsupportedField.scss';

export function UnsupportedField({ field }: FieldProps) {
  return (
    <p className="field-unsupported">
      {field.label}: {getText('fieldNotDisplayed')}
      {field.required && ` ${getText('formBlocked')}`}
    </p>
  );
}
