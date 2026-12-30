const LANGUAGES = ['en', 'pt'] as const;
export type Language = (typeof LANGUAGES)[number];

// Simulates the language chosen by the user. A real application would keep it in the user settings.
export function getLanguage(): Language {
  const language = new URLSearchParams(window.location.search).get('lang');
  return LANGUAGES.find((option) => option === language) ?? 'en';
}
