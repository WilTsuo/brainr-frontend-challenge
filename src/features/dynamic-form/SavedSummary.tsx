import { getText } from '../../lib/texts';
import type { SavedRecord } from './api/formApi';
import { MessageDialog } from '../../components/MessageDialog';
import type { FormSchema } from './schema/formSchema';
import { getDisplayValue } from './schema/formValues';
import './SavedSummary.scss';

interface SavedSummaryProps {
  form: FormSchema;
  values: Record<string, string>;
  saved?: SavedRecord;
  onClose: () => void;
}

// Shows what was saved, so the user can check it. It is built from the schema, so it works for every form.
export function SavedSummary({ form, values, saved, onClose }: SavedSummaryProps) {
  const filledFields = form.fields.filter((field) => field.type !== 'unsupported' && values[field.name]);

  return (
    <MessageDialog type="success" title={saved?.message ?? getText('saved')} onClose={onClose}>
      <dl className="saved-summary">
        {saved?.id && (
          <div>
            <dt>{getText('record')}</dt>
            <dd>{saved.id}</dd>
          </div>
        )}
        {filledFields.map((field) => (
          <div key={field.name}>
            <dt>{field.label}</dt>
            <dd>{getDisplayValue(field, values[field.name] ?? '')}</dd>
          </div>
        ))}
      </dl>
    </MessageDialog>
  );
}
