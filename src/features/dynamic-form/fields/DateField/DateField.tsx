import { useRef } from 'react';
import { formatDate, isIsoDate, parseDate } from '../../../../lib/date';
import { getText } from '../../../../lib/texts';
import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';
import './DateField.scss';

// A native date input follows the language of the browser, which can put the month first.
// The text input always shows dd/mm/yyyy, and the native one is only used for its calendar.
export function DateField(props: FieldProps) {
  const { field, value, isDisabled, onChange } = props;
  const { layoutProps, inputProps } = useFieldInput(props);
  const calendarRef = useRef<HTMLInputElement>(null);

  function handleTextChange(newText: string) {
    // Someone can also type yyyy-mm-dd, and it has to be a real date too.
    const text = formatDate(newText);
    onChange(parseDate(text) ?? text);
  }

  return (
    <FieldLayout {...layoutProps}>
      <div className="date-field">
        <input
          type="text"
          {...inputProps}
          value={formatDate(value)}
          placeholder={getText('dateFormat')}
          pattern="\d{2}/\d{2}/\d{4}"
          title={getText('dateFormat')}
          onChange={(event) => handleTextChange(event.target.value)}
        />
        <button
          type="button"
          className="date-field-button"
          aria-label={`${getText('openCalendar')} ${field.label}`}
          disabled={isDisabled}
          onClick={() => calendarRef.current?.showPicker()}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <rect x="1.5" y="2.5" width="13" height="12" />
            <path d="M1.5 5.5h13M4.5 0.5v3M11.5 0.5v3" />
          </svg>
        </button>
        <input
          ref={calendarRef}
          type="date"
          className="date-field-calendar"
          aria-hidden="true"
          tabIndex={-1}
          disabled={isDisabled}
          value={isIsoDate(value) ? value : ''}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </FieldLayout>
  );
}
