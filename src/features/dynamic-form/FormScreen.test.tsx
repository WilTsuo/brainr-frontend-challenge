import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { FormScreen } from './FormScreen';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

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
    window.history.replaceState(null, '', '/?client=lusiaves');
    render(<FormScreen formId="quality-inspection" />);

    await userEvent.type(await screen.findByLabelText('Core temperature (°C)'), '3.5');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
  });
});
