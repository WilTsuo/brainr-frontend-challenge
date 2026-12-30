import type { FormField } from '../schema/formSchema';

export interface FieldProps {
  field: FormField;
  value: string;
  error?: string;
  isDisabled?: boolean;
  onChange: (value: string) => void;
}
