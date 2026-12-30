import type { FormEvent } from 'react';
import { getText } from '../../lib/texts';
import { fieldRegistry } from './fields/fieldRegistry';
import type { FormSchema } from './schema/formSchema';
import { getSections } from './schema/formSections';
import { useSchemaForm } from './state/useSchemaForm';
import './FormRenderer.scss';

interface FormRendererProps {
  form: FormSchema;
}

export function FormRenderer({ form }: FormRendererProps) {
  const { state, changeField, submit } = useSchemaForm(form);
  const isSaving = state.status === 'saving';
  // A required field that cannot be displayed can never be filled in.
  const isBlocked = form.fields.some((field) => field.type === 'unsupported' && field.required);
  const isDisabled = isSaving || isBlocked;

  function handleSubmit(event: FormEvent) {
    // Prevent the default form submission behavior, which would cause a page reload.
    event.preventDefault();
    void submit();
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

      <button type="submit" disabled={isDisabled}>
        {getText(isSaving ? 'saving' : 'save')}
      </button>

      {state.formError && (
        <p className="form-message form-message-error" role="alert">
          {state.formError}
        </p>
      )}
      {state.status === 'saved' && (
        <p className="form-message form-message-success" role="status">
          {state.savedMessage ?? getText('saved')}
        </p>
      )}
    </form>
  );
}
