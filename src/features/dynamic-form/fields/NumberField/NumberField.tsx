import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';

export function NumberField(props: FieldProps) {
  const { field, onChange } = props;
  const { layoutProps, inputProps } = useFieldInput(props);
  const limits = field.type === 'number' ? { min: field.min, max: field.max } : {};

  return (
    <FieldLayout {...layoutProps}>
      <input type="number" step="any" {...limits} {...inputProps} onChange={(event) => onChange(event.target.value)} />
    </FieldLayout>
  );
}
