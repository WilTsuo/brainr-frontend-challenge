import { describe, expect, it } from 'vitest';
import type { FormDefinition } from './forms';

async function getTexts(url: string): Promise<string[]> {
  const form = (await (await fetch(url)).json()) as FormDefinition;
  return [form.title, ...form.fields.flatMap((field) => [field.label, field.section ?? '', ...(field.options ?? []).map(({ label }) => label)])];
}

describe('translations', () => {
  const forms = ['production-order', 'bird-reception', 'quality-inspection', 'dispatch'];
  const clients = ['lusiaves', 'campoaves'];

  it.each(forms.flatMap((form) => clients.map((client) => [form, client])))(
    'translates every text of %s for %s',
    async (form, client) => {
      const english = await getTexts(`/api/forms/${form}?client=${client}`);
      const portuguese = await getTexts(`/api/forms/${form}?client=${client}&lang=pt`);

      expect(portuguese.filter((text) => text !== '' && english.includes(text))).toEqual([]);
    },
  );

  it('answers in English when the language is unknown', async () => {
    expect(await getTexts('/api/forms/production-order?lang=xx')).toEqual(await getTexts('/api/forms/production-order'));
  });
});
