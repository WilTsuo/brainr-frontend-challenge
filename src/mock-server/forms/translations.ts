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

  'Live Bird Reception': 'Receção de Aves Vivas',
  Dispatch: 'Expedição',
  'Cutting and Deboning': 'Corte e Desossa',
  Shift: 'Turno',
  Morning: 'Manhã',
  Afternoon: 'Tarde',
  Night: 'Noite',
  'Weight that enters the line (kg)': 'Peso que entra na linha (kg)',
  'Breast (kg)': 'Peito (kg)',
  'Thigh (kg)': 'Coxa (kg)',
  'Wing (kg)': 'Asa (kg)',
  'Fillet (kg)': 'Filete (kg)',
  'Truck plate': 'Matrícula do camião',
  'Bird type': 'Tipo de ave',
  'Young chicken': 'Franguito',
  Hen: 'Galinha',
  Rooster: 'Galo',
  Capon: 'Capão',
  'Number of birds': 'Número de aves',
  'Average live weight (kg)': 'Peso vivo médio (kg)',
  'Arrival date': 'Data de chegada',
  'Transport documents checked': 'Documentos de transporte verificados',
  Customer: 'Cliente',
  'Customer order reference': 'Referência da encomenda do cliente',
  'Birds dead on arrival': 'Aves mortas à chegada',
  'Seal number': 'Número do selo',
  'Transport temperature (°C)': 'Temperatura do transporte (°C)',
  'Number of pallets': 'Número de paletes',
  'Net weight (kg)': 'Peso líquido (kg)',
  'Dispatch date': 'Data de expedição',

  // Customers
  'The two original screens.': 'Os dois ecrãs originais.',
  'Own fields and theme, and a batch followed from order to dispatch.':
    'Campos e tema próprios, e um lote seguido da ordem à expedição.',
  'The same steps with other fields: the bird type is chosen in the order.':
    'Os mesmos passos com outros campos: o tipo de ave é escolhido na ordem.',

  // Stages of a batch
  Ordered: 'Encomendado',
  Received: 'Recebido',
  Dispatched: 'Expedido',
  Cut: 'Cortado',
  Inspected: 'Inspecionado',

  // Sections
  Transport: 'Transporte',
  Parts: 'Partes',
  Birds: 'Aves',
  Order: 'Encomenda',
  Load: 'Carga',
  Traceability: 'Rastreabilidade',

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
  'Free-range chicken': 'Frango do campo',
  'Organic chicken': 'Frango biológico',
  'Days outdoors': 'Dias ao ar livre',

  // Errors
  'This field is required.': 'Este campo é obrigatório.',
  'This must be a positive number.': 'Tem de ser um número positivo.',
  'This must be a positive whole number.': 'Tem de ser um número inteiro positivo.',
  'This date is required and cannot be in the future.': 'Esta data é obrigatória e não pode ser posterior a hoje.',
  'Choose the bird type of the production order of this batch.':
    'Escolha o tipo de ave da ordem de produção deste lote.',
  'This must be a whole number, up to the number of birds.':
    'Tem de ser um número inteiro, até ao número de aves.',
  'This must be zero or more.': 'Tem de ser zero ou mais.',
  'The parts weigh {parts} kg, but only {total} kg entered the line.':
    'As partes pesam {parts} kg, mas só entraram {total} kg na linha.',
  'This batch already exists.': 'Este lote já existe.',
  'There is no production order for this batch.': 'Não há nenhuma ordem de produção para este lote.',
  'This batch has not been received yet.': 'Este lote ainda não foi recebido.',
  'Check the transport documents before receiving the birds.':
    'Verifique os documentos de transporte antes de receber as aves.',
  'Batch {batch} was already received.': 'O lote {batch} já foi recebido.',
  'Batch {batch} has no approved inspection, so it cannot leave the factory.':
    'O lote {batch} não tem nenhuma inspeção aprovada, por isso não pode sair da fábrica.',
  'Batch {batch} came in with {received} kg and {dispatched} kg already left. {weight} kg is too much.':
    'O lote {batch} entrou com {received} kg e já saíram {dispatched} kg. {weight} kg é demasiado.',

  // Messages after saving
  'Yield of batch {batch}: {percentage}%.': 'Rendimento do lote {batch}: {percentage}%.',
  'Batch {batch}: {received} kg came in.': 'Lote {batch}: entraram {received} kg.',
  'Batch {batch}: {received} kg came in, {dispatched} kg went out ({percentage}%).':
    'Lote {batch}: entraram {received} kg, saíram {dispatched} kg ({percentage}%).',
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
      section: field.section && translate(field.section),
      options: field.options?.map((option) => ({ ...option, label: translate(option.label) })),
    })),
  };
}
