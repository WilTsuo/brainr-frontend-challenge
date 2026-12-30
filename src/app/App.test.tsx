import { render, screen } from '@testing-library/react';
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

  it('asks for the system first, and uses the logo, icon and title of the chosen one', async () => {
    await fetch('/api/session', { method: 'DELETE' });
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /Lusiaves/ }));

    expect(await screen.findByRole('img', { name: 'Lusiaves' })).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/lusiaves/lusiaves-icon.svg');
    expect(document.title).toBe('Lusiaves');
  });

  it('goes back to the start page after signing out', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('heading', { name: 'Choose the system you want to test' })).toBeInTheDocument();
    expect((await fetch('/api/forms')).status).toBe(401);
  });
});
