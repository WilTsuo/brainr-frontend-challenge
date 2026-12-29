import type { FormField } from '../formSchema';

export interface FieldProps {
  field: FormField;
  value: string;
  error?: string;
  isDisabled?: boolean;
  onChange: (value: string) => void;
}
