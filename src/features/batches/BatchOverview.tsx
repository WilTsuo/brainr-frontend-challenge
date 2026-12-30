import { useEffect, useState } from 'react';
import { getText } from '../../lib/texts';
import { getOverview, type Overview } from './batchesApi';
import './BatchOverview.scss';

const LAST_STEP = 4;

// A screen of its own, not built from a form definition: it shows data instead of asking for it.
export function BatchOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    getOverview()
      .then(setOverview)
      .catch(() => setHasFailed(true));
  }, []);

  if (hasFailed) return <p role="alert">{getText('batchesNotLoaded')}</p>;
  if (!overview) return <p role="status">{getText('loadingBatches')}</p>;

  const formatWeight = (weight: number) => (weight > 0 ? `${weight} kg` : '–');

  return (
    <section className="card">
      <h2>{getText('batches')}</h2>

      <ul className="batch-stages">
        {overview.stages.map(({ id, label, count }) => (
          <li key={id}>
            <strong>{count}</strong>
            {label}
          </li>
        ))}
      </ul>

      <div className="batch-table">
        <table>
          <thead>
            <tr>
              <th scope="col">{getText('batch')}</th>
              <th scope="col">{getText('stage')}</th>
              <th scope="col">{getText('weightIn')}</th>
              <th scope="col">{getText('weightOut')}</th>
            </tr>
          </thead>
          <tbody>
            {overview.batches.map(({ batchNumber, stageId, receivedWeight, dispatchedWeight }) => {
              const stage = overview.stages.find(({ id }) => id === stageId);
              return (
                <tr key={batchNumber}>
                  <th scope="row">{batchNumber}</th>
                  <td>
                    {stage?.label ?? stageId}
                    <progress value={stage?.progress ?? 0} max={LAST_STEP} aria-label={getText('stage')} />
                  </td>
                  <td>{formatWeight(receivedWeight)}</td>
                  <td>{formatWeight(dispatchedWeight)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
