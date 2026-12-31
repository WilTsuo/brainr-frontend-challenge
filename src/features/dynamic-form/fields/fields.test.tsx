import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateField } from './DateField/DateField';
import { SearchSelectField } from './SearchSelectField/SearchSelectField';
import { TextField } from './TextField/TextField';

describe('form fields', () => {
  it('links the error message to the input', () => {
    render(
      <TextField
        field={{ name: 'notes', type: 'text', label: 'Notes', required: false }}
        value=""
        error="Too long."
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Notes')).toBeInvalid();
    expect(screen.getByLabelText('Notes')).toHaveAccessibleDescription('Too long.');
  });

  it('shows dates with the day first and reports them as yyyy-mm-dd', async () => {
    const handleChange = vi.fn();
    const field = { name: 'date', type: 'date' as const, label: 'Date', required: false };
    const { rerender } = render(<DateField field={field} value="2026-12-30" onChange={handleChange} />);
    expect(screen.getByLabelText('Date')).toHaveValue('30/12/2026');

    rerender(<DateField field={field} value="05/01/202" onChange={handleChange} />);
    await userEvent.type(screen.getByLabelText('Date'), '7');

    expect(handleChange).toHaveBeenLastCalledWith('2027-01-05');

    // A date that does not exist is never reported as a valid one, whatever its format.
    rerender(<DateField field={field} value="2027-02-3" onChange={handleChange} />);
    await userEvent.type(screen.getByLabelText('Date'), '1');

    expect(handleChange).toHaveBeenLastCalledWith('31/02/2027');
  });

  describe('SearchSelectField', () => {
    const farms = {
      name: 'farm',
      type: 'search-select' as const,
      label: 'Farm',
      required: false,
      options: [
        { value: 'F1', label: 'North farm' },
        { value: 'F2', label: 'South farm' },
        { value: 'F3', label: 'Southeast farm' },
      ],
    };

    it('filters the options and reports the clicked one', async () => {
      const handleChange = vi.fn();
      render(<SearchSelectField field={farms} value="" onChange={handleChange} />);

      await userEvent.type(screen.getByRole('combobox', { name: 'Farm' }), 'SOUTH');
      expect(screen.getAllByRole('option')).toHaveLength(2);
      await userEvent.click(screen.getByRole('option', { name: 'Southeast farm' }));

      expect(handleChange).toHaveBeenCalledWith('F3');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('can be used with the keyboard', async () => {
      const handleChange = vi.fn();
      render(<SearchSelectField field={farms} value="" onChange={handleChange} />);

      await userEvent.type(screen.getByRole('combobox', { name: 'Farm' }), 'south{ArrowDown}{Enter}');

      expect(handleChange).toHaveBeenCalledWith('F3');
    });

    it('goes back to the chosen option when the text matches nothing', async () => {
      render(<SearchSelectField field={farms} value="F1" onChange={vi.fn()} />);
      const input = screen.getByRole('combobox', { name: 'Farm' });

      await userEvent.type(input, 'xyz');
      expect(screen.getByText('No results')).toBeInTheDocument();
      await userEvent.tab();

      expect(input).toHaveValue('North farm');
    });
  });
});
