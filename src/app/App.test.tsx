import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('opens the first form and switches to another one', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Production Order' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Quality Inspection' }));

    expect(await screen.findByRole('heading', { name: 'Quality Inspection' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Quantity')).not.toBeInTheDocument();
  });

  it('uses the logo, icon and title of the customer', async () => {
    window.history.replaceState(null, '', '/?client=lusiaves');
    render(<App />);
    expect(screen.queryByRole('img', { name: 'BRAINR' })).not.toBeInTheDocument();

    expect(await screen.findByRole('img', { name: 'Lusiaves' })).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="icon"]')).toHaveAttribute('href', '/lusiaves/lusiaves-icon.svg');
    expect(document.title).toBe('Lusiaves');
  });
});
