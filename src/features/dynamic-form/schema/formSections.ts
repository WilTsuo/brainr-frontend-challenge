import type { FormField } from './formSchema';

export interface FormSection {
  title?: string;
  fields: FormField[];
}

// Puts together the fields that follow each other and belong to the same section.
export function getSections(fields: FormField[]): FormSection[] {
  const sections: FormSection[] = [];
  for (const field of fields) {
    const current = sections.at(-1);
    if (current && current.title === field.section) {
      current.fields.push(field);
    } else {
      sections.push({ title: field.section, fields: [field] });
    }
  }
  return sections;
}
