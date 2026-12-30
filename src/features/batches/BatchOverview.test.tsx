import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { BatchOverview } from './BatchOverview';

describe('BatchOverview', () => {
  beforeEach(async () => {
    await fetch('/api/session', { method: 'POST', body: JSON.stringify({ clientId: 'lusiaves' }) });
  });

  it('shows a skeleton while the batches load', async () => {
    render(<BatchOverview />);

    expect(screen.getByRole('status', { name: 'Loading batches…' })).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows and hides the steps of a batch', async () => {
    render(<BatchOverview />);
    const button = await screen.findByRole('button', { name: 'L-103' });

    await userEvent.click(button);
    expect(within(screen.getByRole('table')).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/^Ordered/),
      expect.stringMatching(/^Received4200 kg/),
      expect.stringMatching(/^InspectedRejected/),
    ]);

    await userEvent.click(button);
    expect(within(screen.getByRole('table')).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('finds a batch by its number', async () => {
    render(<BatchOverview />);
    const search = await screen.findByLabelText('Search for a batch');

    await userEvent.type(search, 'l-102');
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['L-102']);

    await userEvent.type(search, 'x');
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('shows the stage and the weight of each batch', async () => {
    render(<BatchOverview />);

    const row = await screen.findByRole('row', { name: /L-101/ });

    expect(within(row).getByText('Dispatched')).toBeInTheDocument();
    expect(within(row).getByText('10000 kg')).toBeInTheDocument();
    expect(within(row).getByText('7200 kg')).toBeInTheDocument();
  });
});
