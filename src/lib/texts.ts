import { getLanguage, type Language } from './language';

// Only the texts that belong to the frontend. Labels and errors arrive from the backend already translated.
const english = {
  chooseSystem: 'Choose the system you want to test',
  signOut: 'Sign out',
  screen: 'Screen',
  save: 'Save',
  saving: 'Saving…',
  saved: 'Saved',
  close: 'Close',
  notSaved: 'Not saved',
  record: 'Record',
  yes: 'Yes',
  no: 'No',
  selectOption: 'Select…',
  typeToSearch: 'Type to search…',
  noResults: 'No results',
  dateFormat: 'dd/mm/yyyy',
  openCalendar: 'Open calendar for',
  loadingForm: 'Loading form',
  fieldNotDisplayed: 'this field cannot be displayed.',
  formBlocked: 'It is required, so this form cannot be saved.',
  formNotLoaded: 'This form could not be loaded. Please try again later.',
  formsNotLoaded: 'The forms could not be loaded. Please try again later.',
  batches: 'Batches',
  batch: 'Batch',
  searchBatch: 'Search for a batch',
  stage: 'Stage',
  weightIn: 'Weight in',
  weightOut: 'Weight out',
  loadingBatches: 'Loading batches…',
  batchesNotLoaded: 'The batches could not be loaded. Please try again later.',
  unexpectedError: 'Unexpected error. Please try again.',
  serverNotReached: 'Could not reach the server. Please try again.',
};

type TextKey = keyof typeof english;

const texts: Record<Language, Record<TextKey, string>> = {
  en: english,
  pt: {
    chooseSystem: 'Escolha o sistema que quer testar',
    signOut: 'Sair',
    screen: 'Ecrã',
    save: 'Gravar',
    saving: 'A gravar…',
    saved: 'Gravado',
    close: 'Fechar',
    notSaved: 'Não foi gravado',
    record: 'Registo',
    yes: 'Sim',
    no: 'Não',
    selectOption: 'Selecionar…',
    typeToSearch: 'Escreva para pesquisar…',
    noResults: 'Sem resultados',
    dateFormat: 'dd/mm/aaaa',
    openCalendar: 'Abrir calendário de',
    loadingForm: 'A carregar o formulário',
    fieldNotDisplayed: 'não é possível mostrar este campo.',
    formBlocked: 'É obrigatório, por isso não é possível gravar este formulário.',
    formNotLoaded: 'Não foi possível carregar este formulário. Tente novamente mais tarde.',
    formsNotLoaded: 'Não foi possível carregar os formulários. Tente novamente mais tarde.',
    batches: 'Lotes',
    batch: 'Lote',
    searchBatch: 'Procurar um lote',
    stage: 'Etapa',
    weightIn: 'Peso de entrada',
    weightOut: 'Peso de saída',
    loadingBatches: 'A carregar os lotes…',
    batchesNotLoaded: 'Não foi possível carregar os lotes. Tente novamente mais tarde.',
    unexpectedError: 'Erro inesperado. Tente novamente.',
    serverNotReached: 'Não foi possível contactar o servidor. Tente novamente.',
  },
};

export function getText(key: TextKey): string {
  return texts[getLanguage()][key];
}
