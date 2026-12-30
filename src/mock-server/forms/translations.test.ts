import { describe, expect, it } from 'vitest';
import type { FormDefinition } from './forms';
import { startSession } from '../session/session';

async function get<T>(url: string): Promise<T> {
  return (await (await fetch(url)).json()) as T;
}

// Every text of every form of the customer that is signed in.
async function getTexts(language: string): Promise<string[]> {
  const list = await get<{ id: string }[]>('/api/forms');
  const forms = await Promise.all(list.map(({ id }) => get<FormDefinition>(`/api/forms/${id}?lang=${language}`)));
  return forms.flatMap(({ title, fields }) => [
    title,
    ...fields.flatMap(({ label, section, options = [] }) => [
      label,
      ...(section ? [section] : []),
      ...options.map((option) => option.label),
    ]),
  ]);
}

describe('translations', () => {
  it.each(['lusiaves', 'campoaves'])('translates every text of the forms of %s', async (client) => {
    startSession(client);
    const english = await getTexts('en');
    const portuguese = await getTexts('pt');

    expect(portuguese.filter((text) => english.includes(text))).toEqual(
      // Products are data, not texts of the form.
      english.filter((text) => /^Product [A-C]$/.test(text)),
    );
  });

  it('answers in English when the language is unknown', async () => {
    expect(await getTexts('xx')).toEqual(await getTexts('en'));
  });
});
