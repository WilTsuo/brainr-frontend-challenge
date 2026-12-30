import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { toIsoDate } from '../../lib/date';
import { getForm } from './api/formApi';
import { FormScreen } from './FormScreen';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

const signIn = (clientId: string) => fetch('/api/session', { method: 'POST', body: JSON.stringify({ clientId }) });

describe('FormScreen', () => {
  it.each(['production-order', 'quality-inspection'])('loads and saves the %s form', async (formId) => {
    render(<FormScreen formId={formId} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
  });

  it('fills the product options from the backend', async () => {
    render(<FormScreen formId="production-order" />);

    expect(await screen.findByRole('option', { name: 'Product C' })).toBeInTheDocument();
  });

  it('shows the message of the backend after saving, when there is one', async () => {
    await signIn('lusiaves');
    const order = { productCode: 'PRD-A', quantity: 1, productionDate: toIsoDate(new Date()), batchNumber: 'L-001' };
    await fetch('/api/production-orders', { method: 'POST', body: JSON.stringify(order) });
    render(<FormScreen formId="bird-reception" />);

    await userEvent.type(await screen.findByLabelText('Batch number'), 'L-001{Enter}');
    await userEvent.type(screen.getByLabelText('Truck plate'), 'AA-00-BB');
    await userEvent.type(screen.getByLabelText('Origin farm'), 'north{Enter}');
    await userEvent.click(screen.getByLabelText('Transport documents checked'));
    await userEvent.selectOptions(screen.getByLabelText('Bird type'), 'ORGANIC');
    await userEvent.type(screen.getByLabelText('Number of birds'), '100');
    await userEvent.type(screen.getByLabelText('Average live weight (kg)'), '2.5');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Batch L-001: 250 kg came in.')).toBeInTheDocument();
  });

  it('shows the cached definition first and keeps the new one for the next time', async () => {
    const newForm = await getForm('production-order');
    const cache = new Map([['production-order', { ...newForm, title: 'Old title' }]]);
    render(<FormScreen formId="production-order" cache={cache} />);

    expect(screen.getByRole('heading', { name: 'Old title' })).toBeInTheDocument();
    await waitFor(() => expect(cache.get('production-order')?.title).toBe('Production Order'));
    expect(screen.getByRole('heading', { name: 'Old title' })).toBeInTheDocument();
  });

  it('updates the options of a cached form, so new records can be chosen', async () => {
    const form = await getForm('production-order');
    const fields = form.fields.map((field) => ('options' in field ? { ...field, options: [] } : field));
    render(<FormScreen formId="production-order" cache={new Map([['production-order', { ...form, fields }]])} />);

    expect(screen.queryByRole('option', { name: 'Product C' })).not.toBeInTheDocument();
    expect(await screen.findByRole('option', { name: 'Product C' })).toBeInTheDocument();
  });

  it('fills in what is already known when a batch is chosen', async () => {
    await signIn('lusiaves');
    render(<FormScreen formId="dispatch" />);

    await userEvent.type(await screen.findByLabelText('Batch number'), 'L-102{Enter}');

    expect(screen.getByLabelText('Customer')).toHaveValue('Example Market');
    expect(screen.getByLabelText('Net weight (kg)')).toHaveValue(6600);
    expect(screen.getByLabelText('Truck plate')).toHaveValue('');
  });

  it('shows labels, buttons and errors in Portuguese', async () => {
    window.history.replaceState(null, '', '/?lang=pt');
    render(<FormScreen formId="production-order" />);

    const quantity = await screen.findByLabelText('Quantidade');
    await userEvent.clear(quantity);
    await userEvent.type(quantity, '-5');
    await userEvent.click(screen.getByRole('button', { name: 'Gravar' }));

    expect(await screen.findByText('A quantidade tem de ser um número inteiro positivo.')).toBeInTheDocument();
  });

  it('explains when the form cannot be loaded', async () => {
    render(<FormScreen formId="non-existent-form" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });

  it('shows the extra fields of a customer', async () => {
    await signIn('lusiaves');
    render(<FormScreen formId="production-order" />);

    await userEvent.type(await screen.findByLabelText('Batch number'), 'L-001');
    await userEvent.type(screen.getByLabelText('Customer'), 'Example Market');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
  });
});
