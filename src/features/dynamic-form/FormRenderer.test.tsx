import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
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

  it('shows what was saved, and hides it when something changes', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Saved');
    expect(screen.getAllByRole('definition').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/^QI-\d+$/),
      'PRD-B',
      'APPROVED',
      formatDate(toIsoDate(new Date())),
    ]);

    await userEvent.type(screen.getByLabelText('Result'), 'X');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows a conflict as a form error', async () => {
    render(<FormRenderer form={formSchema.parse(inspection)} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Saved');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already has an inspection');
  });

  it('shows an error about a field that is not in the form', async () => {
    const fields = inspection.fields.filter((field) => field.name !== 'inspectionDate');
    render(<FormRenderer form={formSchema.parse({ ...inspection, fields })} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Inspection date is required.');
  });

  it('blocks saving when a required field cannot be displayed', () => {
    const signature = { name: 'signature', type: 'signature', label: 'Signature', required: true };
    const form = formSchema.parse({ ...inspection, fields: [...inspection.fields, signature] });
    render(<FormRenderer form={form} />);

    expect(screen.getByLabelText('Result')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });
});
