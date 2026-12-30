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
});
