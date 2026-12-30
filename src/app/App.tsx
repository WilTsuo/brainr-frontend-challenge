import { useEffect, useState } from 'react';
import { getFormList } from '../features/dynamic-form/api/formApi';
import { FormScreen } from '../features/dynamic-form/FormScreen';
import type { FormSummary } from '../features/dynamic-form/schema/formSchema';

export function App() {
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    getFormList()
      .then(setForms)
      .catch(() => setHasFailed(true));
  }, []);

  // The first form is shown until the user picks another one.
  const activeId = selectedId ?? forms[0]?.id;

  return (
    <div className="layout">
      <header className="shellbar">
        <img className="shellbar-logo" src="/brainr-logo.svg" alt="BRAINR" />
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
        {hasFailed && <p role="alert">The forms could not be loaded. Please try again later.</p>}
        {activeId && <FormScreen key={activeId} formId={activeId} />}
      </main>
    </div>
  );
}
