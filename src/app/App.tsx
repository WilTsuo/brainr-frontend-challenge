import { useEffect, useState, type CSSProperties } from 'react';
import { getFormList } from '../features/dynamic-form/api/formApi';
import { FormScreen } from '../features/dynamic-form/FormScreen';
import type { FormSummary } from '../features/dynamic-form/schema/formSchema';
import { getText } from '../lib/texts';
import { getTheme, type Theme } from './theme';
import './App.scss';

export function App() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  // undefined while it loads, null when the customer has no theme.
  const [theme, setTheme] = useState<Theme | null | undefined>(undefined);

  useEffect(() => {
    getFormList()
      .then(setForms)
      .catch(() => setHasFailed(true));
  }, []);

  useEffect(() => {
    // Without a theme the application keeps its standard look, so this error is not shown.
    getTheme()
      .then(setTheme)
      .catch(() => setTheme(null));
  }, []);

  // The first form is shown until the user picks another one.
  const activeId = selectedId ?? forms[0]?.id;

  // Waits for the theme, so a customer never sees the standard look for a moment.
  if (theme === undefined) return null;

  return (
    <div className="layout" style={theme?.cssVariables as CSSProperties | undefined}>
      {/* React moves these two to the <head> of the page. */}
      <title>{theme?.customerName ?? 'BRAINR'}</title>
      <link rel="icon" href={theme?.iconUrl ?? '/favicon.png'} />

      <header className="shellbar">
        <img
          className="shellbar-logo"
          src={theme?.logoUrl ?? '/brainr-logo.svg'}
          alt={theme?.customerName ?? 'BRAINR'}
        />
      </header>

      <nav className="tabs">
        {forms.map((form) => (
          <button
            key={form.id}
            type="button"
            className={form.id === activeId ? 'tab active' : 'tab'}
            onClick={() => setSelectedId(form.id)}
          >
            {form.title}
          </button>
        ))}
      </nav>

      <main className="content">
        {hasFailed && <p role="alert">{getText('formsNotLoaded')}</p>}
        {activeId && <FormScreen key={activeId} formId={activeId} />}
      </main>
    </div>
  );
}
