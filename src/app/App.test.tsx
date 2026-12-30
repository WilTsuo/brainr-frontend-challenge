import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('opens the first form and switches to another one', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Production Order' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Quality Inspection' }));

    expect(await screen.findByRole('heading', { name: 'Quality Inspection' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity')).not.toBeInTheDocument();
  });

  it('can also switch with the list of narrow screens', async () => {
    render(<App />);

    await screen.findByRole('option', { name: 'Quality Inspection' });
    await userEvent.selectOptions(screen.getByLabelText('Screen'), 'Quality Inspection');

    expect(await screen.findByRole('heading', { name: 'Quality Inspection' })).toBeInTheDocument();
  });

  it('asks for the system first, and uses the logo, icon and title of the chosen one', async () => {
    await fetch('/api/session', { method: 'DELETE' });
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /Lusiaves/ }));

    expect(await screen.findByRole('img', { name: 'Lusiaves' })).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/lusiaves/lusiaves-icon.svg');
    expect(document.title).toBe('Lusiaves');
  });

  it('shows a form that was already opened without loading it again', async () => {
    render(<App />);
    await screen.findByLabelText('Quantity');
    await userEvent.click(screen.getByRole('button', { name: 'Quality Inspection' }));
    await screen.findByLabelText('Result');

    fireEvent.click(screen.getByRole('button', { name: 'Production Order' }));

    expect(screen.getByLabelText('Quantity')).toBeInTheDocument();
  });

  it('does not keep the forms of one customer for the next one', async () => {
    await fetch('/api/session', { method: 'DELETE' });
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: /Lusiaves/ }));
    // The batches come first for the customers that have them.
    expect(await screen.findByRole('heading', { name: 'Batches' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Production Order' }));
    await screen.findByLabelText('Batch number');

    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await userEvent.click(await screen.findByRole('button', { name: /BRAINR/ }));

    await screen.findByLabelText('Quantity');
    expect(screen.queryByLabelText('Batch number')).not.toBeInTheDocument();
  });

  it('goes back to the start page after signing out', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { name: 'Choose the system you want to test' })).toBeInTheDocument();
    expect((await fetch('/api/forms')).status).toBe(401);
  });
});
