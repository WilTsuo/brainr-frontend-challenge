import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FormScreen } from './FormScreen';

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

  it('explains when the form cannot be loaded', async () => {
    render(<FormScreen formId="non-existent-form" />);

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
