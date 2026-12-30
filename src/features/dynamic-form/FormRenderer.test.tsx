import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate, toIsoDate } from '../../lib/date';
import { FormRenderer } from './FormRenderer';
import { formSchema } from './schema/formSchema';

const inspection = {
  schemaVersion: 1,
  id: 'quality-inspection',
  title: 'Quality Inspection',
  endpoint: '/api/quality-inspections',
  fields: [
    { name: 'productCode', type: 'text', label: 'Product', defaultValue: 'PRD-B' },
    { name: 'result', type: 'text', label: 'Result', defaultValue: 'APPROVED' },
    { name: 'inspectionDate', type: 'date', label: 'Inspection date', defaultValue: 'today' },
  ],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('FormRenderer', () => {
  it('shows a backend error next to its field and keeps the value', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    const result = screen.getByLabelText('Result');

    await userEvent.clear(result);
    await userEvent.type(result, 'MAYBE');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Result must be APPROVED or REJECTED.')).toBeInTheDocument();
    expect(result).toHaveValue('MAYBE');
  });

  it('shows what was saved in a dialog, and clears the form when it closes', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    await userEvent.type(screen.getByLabelText('Product'), '{Backspace}A');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('dialog', { name: 'Saved' })).toBeInTheDocument();
    expect(screen.getAllByRole('definition').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/^QI-\d+$/),
      'PRD-A',
      'APPROVED',
      formatDate(toIsoDate(new Date())),
    ]);

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Product')).toHaveValue('PRD-B');
  });

  it('shows a conflict in a dialog and keeps the values', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    const product = screen.getByLabelText('Product');

    for (const dialog of ['dialog', 'alertdialog']) {
      await userEvent.type(product, '{Backspace}A');
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      await screen.findByRole(dialog);
      if (dialog === 'dialog') await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    }

    expect(screen.getByRole('alertdialog')).toHaveTextContent('already has an inspection');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(product).toHaveValue('PRD-A');
  });

  it('shows an error about a field that is not in the form', async () => {
    const fields = inspection.fields.filter((field) => field.name !== 'inspectionDate');
    render(<FormRenderer form={formSchema.parse({ ...inspection, fields })} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Inspection date is required.');
  });

  it('explains when the server cannot be reached and keeps the values', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    await userEvent.type(screen.getByLabelText('Product'), '{Backspace}A');
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alertdialog')).toHaveTextContent('Could not reach the server.');
    expect(screen.getByLabelText('Product')).toHaveValue('PRD-A');
  });

  it('cannot be changed or saved again while it is saving', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    // An answer that never arrives.
    vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(new Promise(() => {}));

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByLabelText('Product')).toBeDisabled();
  });

  it('marks only the required fields', () => {
    const [product, ...others] = inspection.fields;
    render(<FormRenderer form={formSchema.parse({ ...inspection, fields: [{ ...product, required: true }, ...others] })} />);

    expect(screen.getByText('Product')).toHaveClass('label-required');
    expect(screen.getByText('Result')).not.toHaveClass('label-required');
    expect(screen.getByText('* Required field')).toBeInTheDocument();
  });

  it('blocks saving when a required field cannot be displayed', () => {
    const signature = { name: 'signature', type: 'signature', label: 'Signature', required: true };
    const form = formSchema.parse({ ...inspection, fields: [...inspection.fields, signature] });
    render(<FormRenderer form={form} />);

    expect(screen.getByLabelText('Result')).toBeInTheDocument();
    expect(screen.getByText(/cannot be displayed/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });
});
