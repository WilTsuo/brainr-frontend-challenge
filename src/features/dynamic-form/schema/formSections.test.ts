import { describe, expect, it } from 'vitest';
import type { FormField } from './formSchema';
import { getSections } from './formSections';

const createField = (name: string, section?: string): FormField => ({
  name,
  type: 'text',
  label: name,
  required: false,
  section,
});

describe('getSections', () => {
  it('groups the fields of each section and keeps their order', () => {
    const fields = [createField('batch'), createField('truck', 'Transport'), createField('farm', 'Transport')];

    expect(getSections(fields)).toEqual([
      { title: undefined, fields: [fields[0]] },
      { title: 'Transport', fields: [fields[1], fields[2]] },
    ]);
  });
});
