import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BatchOverview } from './BatchOverview';

describe('BatchOverview', () => {
  it('shows the stage and the weight of each batch', async () => {
    await fetch('/api/session', { method: 'POST', body: JSON.stringify({ clientId: 'lusiaves' }) });
    render(<BatchOverview />);

    const row = await screen.findByRole('row', { name: /L-101/ });

    expect(within(row).getByText('Dispatched')).toBeInTheDocument();
    expect(within(row).getByText('10000 kg')).toBeInTheDocument();
    expect(within(row).getByText('7200 kg')).toBeInTheDocument();
  });
});
