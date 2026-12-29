import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from './NumberField/NumberField';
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
