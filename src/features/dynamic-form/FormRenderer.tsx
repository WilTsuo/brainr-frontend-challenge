import type { FormEvent } from 'react';
import { getText } from '../../lib/texts';
import { fieldRegistry } from './fields/fieldRegistry';
import type { FormSchema } from './schema/formSchema';
import { MessageDialog } from '../../components/MessageDialog';
import { SavedSummary } from './SavedSummary';
import { getSections } from './schema/formSections';
import { useSchemaForm } from './state/useSchemaForm';
import './FormRenderer.scss';

interface FormRendererProps {
  form: FormSchema;
  // Called when the user closes the summary of what was saved.
  onSaved?: () => void;
}

export function FormRenderer({ form, onSaved }: FormRendererProps) {
  const { state, changeField, submit, reset, dismissError } = useSchemaForm(form);
  const isSaving = state.status === 'saving';
  // A required field that cannot be displayed can never be filled in.
  const isBlocked = form.fields.some((field) => field.type === 'unsupported' && field.required);
  const isDisabled = isSaving || isBlocked;

  function handleSubmit(event: FormEvent) {
    // Prevent the default form submission behavior, which would cause a page reload.
    event.preventDefault();
    void submit();
  }

  function handleSavedClose() {
    reset();
    onSaved?.();
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{form.title}</h2>

      {getSections(form.fields).map((section) => (
        <fieldset key={section.fields[0]?.name} className="form-section">
          {section.title && <legend>{section.title}</legend>}
          {section.fields.map((field) => {
            const Field = fieldRegistry[field.type];
            return (
              <div key={field.name} className={field.size === 'small' ? 'form-field-small' : undefined}>
                <Field
                  field={field}
                  value={state.values[field.name] ?? ''}
                  error={state.fieldErrors[field.name]}
                  isDisabled={isDisabled}
                  onChange={(value) => changeField(field.name, value)}
                />
              </div>
            );
          })}
        </fieldset>
      ))}

      {form.fields.some((field) => field.required) && <p className="form-hint">{getText('requiredHint')}</p>}

      <button type="submit" disabled={isDisabled}>
        {getText(isSaving ? 'saving' : 'save')}
      </button>

      {state.formError && (
        <MessageDialog type="error" title={getText('notSaved')} onClose={dismissError}>
          <p>{state.formError}</p>
        </MessageDialog>
      )}
      {state.status === 'saved' && (
        <SavedSummary form={form} values={state.values} saved={state.saved} onClose={handleSavedClose} />
      )}
    </form>
  );
}
