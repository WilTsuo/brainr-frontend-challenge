import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { getText } from '../../../../lib/texts';
import { FieldLayout } from '../FieldLayout';
import type { FieldProps } from '../props';
import { useFieldInput } from '../useFieldInput';
import './SearchSelectField.scss';

// A select that filters its options while the user types. Follows the WAI-ARIA combobox pattern.
export function SearchSelectField(props: FieldProps) {
  const { field, value, onChange } = props;
  const { layoutProps, inputProps } = useFieldInput(props);
  // What the user is typing, or null when the list is closed.
  const [search, setSearch] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeOptionRef = useRef<HTMLLIElement>(null);

  // Keeps the active option in sight when the list is longer than its box.
  useEffect(() => {
    activeOptionRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex]);

  const options = field.type === 'search-select' ? (field.options ?? []) : [];
  const selectedLabel = options.find((option) => option.value === value)?.label ?? '';
  const isOpen = search !== null;
  const matches = options.filter((option) => option.label.toLowerCase().includes((search ?? '').trim().toLowerCase()));
  const listId = `${inputProps.id}-list`;
  const getOptionId = (index: number) => `${listId}-${index}`;

  function open(text: string) {
    setSearch(text);
    setActiveIndex(0);
  }

  function choose(newValue: string) {
    onChange(newValue);
    setSearch(null);
  }

  function moveActive(step: number) {
    setActiveIndex(Math.max(0, Math.min(activeIndex + step, matches.length - 1)));
  }

  function handleChange(text: string) {
    open(text);
    if (text === '') onChange('');
  }

  function handleKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (isOpen) {
          moveActive(event.key === 'ArrowDown' ? 1 : -1);
        } else {
          open('');
        }
        break;
      case 'Enter': {
        if (!isOpen) break;
        // Chooses the option instead of submitting the form.
        event.preventDefault();
        const option = matches[activeIndex];
        if (option) choose(option.value);
        break;
      }
      case 'Escape':
        setSearch(null);
        break;
    }
  }

  return (
    <FieldLayout {...layoutProps}>
      <div className="search-select">
        <input
          type="text"
          role="combobox"
          autoComplete="off"
          placeholder={getText('typeToSearch')}
          {...inputProps}
          value={search ?? selectedLabel}
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={isOpen && matches.length > 0 ? getOptionId(activeIndex) : undefined}
          onClick={() => open('')}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setSearch(null)}
        />
        {isOpen && matches.length > 0 && (
          <ul id={listId} role="listbox" aria-label={field.label} className="search-select-list">
            {matches.map((option, index) => (
              <li
                key={option.value}
                id={getOptionId(index)}
                ref={index === activeIndex ? activeOptionRef : undefined}
                role="option"
                aria-selected={index === activeIndex}
                // Keeps the focus in the input, so the list does not close before the click.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option.value)}
              >
                {option.label}
              </li>
            ))}
          </ul>
        )}
        {isOpen && matches.length === 0 && (
          <p role="status" className="search-select-list">
            {getText('noResults')}
          </p>
        )}
      </div>
    </FieldLayout>
  );
}
