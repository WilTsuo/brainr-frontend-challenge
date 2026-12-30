import { useEffect, useState } from 'react';
import { getText } from '../../lib/texts';
import { getOverview, type Overview } from './batchesApi';
import { BatchSkeleton } from './BatchSkeleton';
import { BatchTable } from './BatchTable';
import './BatchOverview.scss';

// A screen of its own, not built from a form definition: it shows data instead of asking for it.
export function BatchOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getOverview()
      .then(setOverview)
      .catch(() => setHasFailed(true));
  }, []);

  if (hasFailed) return <p role="alert">{getText('batchesNotLoaded')}</p>;
  if (!overview) return <BatchSkeleton />;

  const matches = overview.batches.filter(({ batchNumber }) =>
    batchNumber.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <section className="card batch-overview">
      <h2>{getText('batches')}</h2>

      <ul className="batch-stages">
        {overview.stages.map(({ id, label, count }) => (
          <li key={id}>
            <strong>{count}</strong>
            {label}
          </li>
        ))}
      </ul>

      <label className="field">
        {getText('searchBatch')}
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>

      <BatchTable batches={matches} stages={overview.stages} />
    </section>
  );
}
