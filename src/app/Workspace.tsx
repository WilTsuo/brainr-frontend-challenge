import { useEffect, useState, type CSSProperties } from 'react';
import { BatchOverview } from '../features/batches/BatchOverview';
import { getFormList } from '../features/dynamic-form/api/formApi';
import { FormScreen, type FormCache } from '../features/dynamic-form/FormScreen';
import type { FormSummary } from '../features/dynamic-form/schema/formSchema';
import { getText } from '../lib/texts';
import type { Client } from './session';

const BATCHES_ID = 'batches';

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

  // Added once the forms are known, so the tabs do not move.
  const hasBatchesTab = client.hasBatches && forms.length > 0;
  const tabs = hasBatchesTab ? [{ id: BATCHES_ID, title: getText('batches') }, ...forms] : forms;

  // The first tab is shown until the user picks another one.
  const activeId = selectedId ?? tabs[0]?.id;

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
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={tab.id === activeId ? 'tab active' : 'tab'}
            onClick={() => setSelectedId(tab.id)}
          >
            {tab.title}
          </button>
        ))}
      </nav>

      {/* On narrow screens a list replaces the tabs, which would take several lines. */}
      <label className="screen-select">
        {getText('screen')}
        <select value={activeId ?? ''} onChange={(event) => setSelectedId(event.target.value)}>
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.title}
            </option>
          ))}
        </select>
      </label>

      <main className={activeId === BATCHES_ID ? 'content content-wide' : 'content'}>
        {hasFailed && <p role="alert">{getText('formsNotLoaded')}</p>}
        {activeId === BATCHES_ID && <BatchOverview />}
        {activeId && activeId !== BATCHES_ID && <FormScreen key={activeId} formId={activeId} cache={cache} />}
      </main>
    </div>
  );
}
