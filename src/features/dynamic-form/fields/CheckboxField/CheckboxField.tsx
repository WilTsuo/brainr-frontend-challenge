import { FieldError } from '../FieldError';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';
import '../field.scss';
import './CheckboxField.scss';

// Form values are text, so a checkbox is stored as 'true' or 'false'.
export function CheckboxField(props: FieldProps) {
  const { layoutProps, inputProps } = useFieldInput(props);

  return (
    <div className="field">
      <div className="checkbox-field">
        <input
          type="checkbox"
          {...inputProps}
          checked={props.value === 'true'}
          onChange={(event) => props.onChange(String(event.target.checked))}
        />
        <label htmlFor={layoutProps.inputId} className={layoutProps.isRequired ? 'label-required' : undefined}>
          {layoutProps.label}
        </label>
      </div>
      <FieldError id={layoutProps.errorId} message={layoutProps.error} />
    </div>
  );
}
