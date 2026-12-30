import { useEffect, useState } from 'react';
import { getText } from '../../lib/texts';
import { getForm } from './api/formApi';
import { FormRenderer } from './FormRenderer';
import type { FormSchema } from './schema/formSchema';
import { FormSkeleton } from './FormSkeleton';

interface FormScreenProps {
  formId: string;
}

export function FormScreen({ formId }: FormScreenProps) {
  const [form, setForm] = useState<FormSchema | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    // Ignores the answer if the user has already left this screen.
    let isCurrent = true;
    getForm(formId)
      .then((loadedForm) => {
        if (isCurrent) setForm(loadedForm);
      })
      .catch(() => {
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [formId]);

  if (hasFailed) {
    return <p role="alert">{getText('formNotLoaded')}</p>;
  }
  if (form === null) {
    return <FormSkeleton />;
  }
  return <FormRenderer form={form} />;
}
