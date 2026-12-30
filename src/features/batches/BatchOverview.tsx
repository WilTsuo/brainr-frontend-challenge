import { Fragment, useEffect, useState } from 'react';
import { getText } from '../../lib/texts';
import { getOverview, type Overview } from './batchesApi';
import { BatchSteps } from './BatchSteps';
import './BatchOverview.scss';

const LAST_STEP = 4;

// A screen of its own, not built from a form definition: it shows data instead of asking for it.
export function BatchOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [openBatch, setOpenBatch] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getOverview()
      .then(setOverview)
      .catch(() => setHasFailed(true));
  }, []);

  if (hasFailed) return <p role="alert">{getText('batchesNotLoaded')}</p>;
  if (!overview) return <p role="status">{getText('loadingBatches')}</p>;

  const matches = overview.batches.filter(({ batchNumber }) =>
    batchNumber.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const formatWeight = (weight: number) => (weight > 0 ? `${weight} kg` : '–');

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
            {matches.map(({ batchNumber, stageId, receivedWeight, dispatchedWeight, steps }) => {
              const stage = overview.stages.find(({ id }) => id === stageId);
              const isOpen = batchNumber === openBatch;
              return (
                <Fragment key={batchNumber}>
                  <tr>
                    <th scope="row">
                      <button
                        type="button"
                        className="batch-toggle"
                        aria-expanded={isOpen}
                        onClick={() => setOpenBatch(isOpen ? null : batchNumber)}
                      >
                        {batchNumber}
                      </button>
                    </th>
                    <td>
                      {stage?.label ?? stageId}
                      <progress
                        className={stageId === 'REJECTED' ? 'batch-rejected' : undefined}
                        value={stage?.progress ?? 0}
                        max={LAST_STEP}
                        aria-label={getText('stage')}
                      />
                    </td>
                    <td>{formatWeight(receivedWeight)}</td>
                    <td>{formatWeight(dispatchedWeight)}</td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={4}>
                        <BatchSteps steps={steps} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {matches.length === 0 && <p role="status">{getText('noResults')}</p>}
      </div>
    </section>
  );
}
