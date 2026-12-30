import { describe, expect, it } from 'vitest';
import { formSchema } from './formSchema';

const validForm = {
  schemaVersion: 1,
  id: 'example',
  title: 'Example',
  endpoint: '/api/example',
  fields: [{ name: 'notes', type: 'text', label: 'Notes' }],
};

describe('formSchema', () => {
  it('keeps the other fields when a type is unknown', () => {
    const form = formSchema.parse({
      ...validForm,
      fields: [...validForm.fields, { name: 'signature', type: 'signature', label: 'Signature' }],
    });

    expect(form.fields[0]).toMatchObject({ name: 'notes', type: 'text' });
    expect(form.fields[1]).toMatchObject({
      type: 'unsupported',
      originalType: 'signature',
    });
  });

  it('ignores a size that it does not know', () => {
    const form = formSchema.parse({ ...validForm, fields: [{ ...validForm.fields[0], size: 'gigantic' }] });

    expect(form.fields[0]).toMatchObject({ type: 'text', size: undefined });
  });
});
