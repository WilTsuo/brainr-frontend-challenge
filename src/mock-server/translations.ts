import type { FormDefinition } from './forms';

// The English text is the key, so a text without a translation is shown in English.
const portuguese: Record<string, string> = {
  // Forms
  'Production Order': 'Ordem de Produção',
  'Quality Inspection': 'Inspeção de Qualidade',
  Product: 'Produto',
  Quantity: 'Quantidade',
  'Production date': 'Data de produção',
  Result: 'Resultado',
  Approved: 'Aprovado',
  Rejected: 'Rejeitado',
  'Inspection date': 'Data de inspeção',

  // Fields of each customer
  'Batch number': 'Número do lote',
  'Origin farm': 'Exploração de origem',
  'North farm': 'Exploração Norte',
  'South farm': 'Exploração Sul',
  'East farm': 'Exploração Este',
  'West farm': 'Exploração Oeste',
  'Northeast farm': 'Exploração Nordeste',
  'Southwest farm': 'Exploração Sudoeste',
  'Core temperature (°C)': 'Temperatura interna (°C)',
  'Packaging is intact': 'Embalagem intacta',
  'Product line': 'Linha de produto',
  'Free-range chicken': 'Frango do campo',
  'Organic chicken': 'Frango biológico',
  'Days outdoors': 'Dias ao ar livre',

  // Errors
  'Unknown product.': 'Produto desconhecido.',
  'Quantity must be a positive whole number.': 'A quantidade tem de ser um número inteiro positivo.',
  'Quantity exceeds the plant capacity ({max}).': 'A quantidade excede a capacidade da fábrica ({max}).',
  'Production date is required.': 'A data de produção é obrigatória.',
  'Production date cannot be in the past.': 'A data de produção não pode ser anterior a hoje.',
  'Production order {id} already exists for this product on {date}.':
    'A ordem de produção {id} já existe para este produto em {date}.',
  'Result must be APPROVED or REJECTED.': 'O resultado tem de ser Aprovado ou Rejeitado.',
  'Inspection date is required.': 'A data de inspeção é obrigatória.',
  'Inspection date cannot be in the future.': 'A data de inspeção não pode ser posterior a hoje.',
  'Product {product} already has an inspection ({result}) registered on {date}.':
    'O produto {product} já tem uma inspeção ({result}) registada em {date}.',
};

export type Translate = (text: string, values?: Record<string, string | number>) => string;

// Values such as {max} are filled in after the translation, because their place can change with the language.
export function getTranslate(language: string | null): Translate {
  return (text, values = {}) => {
    const translated = language === 'pt' ? (portuguese[text] ?? text) : text;
    return translated.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder));
  };
}

export function translateForm(form: FormDefinition, translate: Translate): FormDefinition {
  return {
    ...form,
    title: translate(form.title),
    fields: form.fields.map((field) => ({
      ...field,
      label: translate(field.label),
      options: field.options?.map((option) => ({ ...option, label: translate(option.label) })),
    })),
  };
}
