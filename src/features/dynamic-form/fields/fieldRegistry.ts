import type { ComponentType } from 'react';
import type { FormField } from '../schema/formSchema';
import type { FieldProps } from './props';
import { TextField } from './TextField/TextField';
import { SelectField } from './SelectField/SelectField';
import { DateField } from './DateField/DateField';
import { NumberField } from './NumberField/NumberField';
import { CheckboxField } from './CheckboxField/CheckboxField';
import { SearchSelectField } from './SearchSelectField/SearchSelectField';
import { UnsupportedField } from './UnsupportedField/UnsupportedField';

// To support a new field type, add it to formSchema.ts and register its component here.
export const fieldRegistry: Record<FormField['type'], ComponentType<FieldProps>> = {
  text: TextField,
  select: SelectField,
  date: DateField,
  number: NumberField,
  checkbox: CheckboxField,
  'search-select': SearchSelectField,
  unsupported: UnsupportedField,
};
