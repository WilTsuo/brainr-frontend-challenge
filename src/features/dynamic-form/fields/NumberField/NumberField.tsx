import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';

export function NumberField(props: FieldProps) {
  const { layoutProps, inputProps } = useFieldInput(props);

  return (
    <FieldLayout {...layoutProps}>
      <input type="number" step="any" {...inputProps} onChange={(event) => props.onChange(event.target.value)} />
    </FieldLayout>
  );
}
