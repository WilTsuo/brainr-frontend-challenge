import { useEffect, useState } from 'react';
import { getText } from '../../lib/texts';
import { getForm } from './api/formApi';
import { FormRenderer } from './FormRenderer';
import { withNewOptions, type FormSchema } from './schema/formSchema';
import { FormSkeleton } from './FormSkeleton';

export type FormCache = Map<string, FormSchema>;

interface FormScreenProps {
  formId: string;
  // Definitions already loaded, so a form that was opened before appears at once.
  cache?: FormCache;
}

export function FormScreen({ formId, cache }: FormScreenProps) {
  const [form, setForm] = useState<FormSchema | null>(cache?.get(formId) ?? null);
  const [hasFailed, setHasFailed] = useState(false);
  // Loads the form again after each save, because the record can change the options, such as the weight left in a batch.
  const [saveCount, setSaveCount] = useState(0);

  useEffect(() => {
    // Ignores the answer if the user has already left this screen.
    let isCurrent = true;
    getForm(formId)
      .then((loadedForm) => {
        // A newer definition is kept for the next time, so the form never changes while someone fills it in.
        // Only the options are updated, because a batch or a product may have just been created.
        cache?.set(formId, loadedForm);
        if (isCurrent) setForm((shownForm) => (shownForm ? withNewOptions(shownForm, loadedForm) : loadedForm));
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [formId, cache, saveCount]);

  if (form) {
    return <FormRenderer form={form} onSaved={() => setSaveCount((count) => count + 1)} />;
  }
  if (hasFailed) {
    return <p role="alert">{getText('formNotLoaded')}</p>;
  }
  return <FormSkeleton />;
}
