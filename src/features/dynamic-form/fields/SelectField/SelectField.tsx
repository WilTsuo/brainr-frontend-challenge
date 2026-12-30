import { getText } from '../../../../lib/texts';
import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';

export function SelectField(props: FieldProps) {
  const { field, onChange } = props;
  const { layoutProps, inputProps } = useFieldInput(props);
  const options = field.type === 'select' ? (field.options ?? []) : [];

  return (
    <FieldLayout {...layoutProps}>
      <select {...inputProps} onChange={(event) => onChange(event.target.value)}>
        <option value="">{getText('selectOption')}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldLayout>
  );
}
