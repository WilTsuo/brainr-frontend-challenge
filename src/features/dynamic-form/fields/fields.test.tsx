import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CheckboxField } from './CheckboxField/CheckboxField';
import { DateField } from './DateField/DateField';
import { NumberField } from './NumberField/NumberField';
import { SearchSelectField } from './SearchSelectField/SearchSelectField';
import { SelectField } from './SelectField/SelectField';
import { TextField } from './TextField/TextField';
import { UnsupportedField } from './UnsupportedField/UnsupportedField';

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

  it('reports a typed number as text', async () => {
    const handleChange = vi.fn();
    render(
      <NumberField
        field={{ name: 'quantity', type: 'number', label: 'Quantity', required: false }}
        value=""
        onChange={handleChange}
      />,
    );
    await userEvent.type(screen.getByLabelText('Quantity'), '5');
    expect(handleChange).toHaveBeenCalledWith('5');
  });

  it('reports the value of the selected option', async () => {
    const handleChange = vi.fn();
    render(
      <SelectField
        field={{
          name: 'result',
          type: 'select',
          label: 'Result',
          required: false,
          options: [
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
          ],
        }}
        value=""
        onChange={handleChange}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText('Result'), 'REJECTED');
    expect(handleChange).toHaveBeenCalledWith('REJECTED');
  });

  it('shows dates with the day first and reports them as yyyy-mm-dd', async () => {
    const handleChange = vi.fn();
    const field = { name: 'date', type: 'date' as const, label: 'Date', required: false };
    const { rerender } = render(<DateField field={field} value="2026-12-30" onChange={handleChange} />);
    expect(screen.getByLabelText('Date')).toHaveValue('30/12/2026');

    rerender(<DateField field={field} value="05/01/202" onChange={handleChange} />);
    await userEvent.type(screen.getByLabelText('Date'), '7');

    expect(handleChange).toHaveBeenLastCalledWith('2027-01-05');
  });

  it('reports a checkbox as true or false', async () => {
    const handleChange = vi.fn();
    render(
      <CheckboxField
        field={{ name: 'intact', type: 'checkbox', label: 'Intact', required: false }}
        value="false"
        onChange={handleChange}
      />,
    );

    await userEvent.click(screen.getByRole('checkbox', { name: 'Intact' }));

    expect(handleChange).toHaveBeenCalledWith('true');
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

  it('explains when a field cannot be displayed', () => {
    render(
      <UnsupportedField
        field={{
          name: 'signature',
          type: 'unsupported',
          label: 'Signature',
          required: true,
          originalType: 'signature',
        }}
        value=""
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/cannot be displayed/)).toBeInTheDocument();
  });
});
