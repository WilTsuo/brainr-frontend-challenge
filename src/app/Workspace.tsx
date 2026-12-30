import { useEffect, useState, type CSSProperties } from 'react';
import { getFormList } from '../features/dynamic-form/api/formApi';
import { FormScreen, type FormCache } from '../features/dynamic-form/FormScreen';
import type { FormSummary } from '../features/dynamic-form/schema/formSchema';
import { getText } from '../lib/texts';
import type { Client } from './session';

interface WorkspaceProps {
  client: Client;
  onSignOut: () => void;
}

// What a customer sees after signing in: its theme, its screens and nothing from the others.
export function Workspace({ client, onSignOut }: WorkspaceProps) {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  // It lives only while the customer is signed in, so the next one never sees these forms.
  const [cache] = useState<FormCache>(() => new Map());

  useEffect(() => {
    getFormList()
      .then(setForms)
      .catch(() => setHasFailed(true));
  }, []);

  // The first form is shown until the user picks another one.
  const activeId = selectedId ?? forms[0]?.id;

  return (
    <div className="layout" style={client.cssVariables as CSSProperties}>
      {/* React moves these two to the <head> of the page. */}
      <title>{client.customerName}</title>
      <link rel="icon" href={client.iconUrl} />

      <header className="shellbar">
        <img className="shellbar-logo" src={client.logoUrl} alt={client.customerName} />
        <button type="button" className="sign-out" onClick={onSignOut}>
          {getText('signOut')}
        </button>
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
        {activeId && <FormScreen key={activeId} formId={activeId} cache={cache} />}
      </main>
    </div>
  );
}
