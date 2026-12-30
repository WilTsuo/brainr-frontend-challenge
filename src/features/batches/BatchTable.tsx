import { Fragment, useState } from 'react';
import { getText } from '../../lib/texts';
import type { Overview } from './batchesApi';
import { BatchSteps } from './BatchSteps';
import './BatchTable.scss';

const LAST_STEP = 4;

// One row for each batch, which opens to show its steps.
export function BatchTable({ batches, stages }: Overview) {
  const [openBatch, setOpenBatch] = useState<string | null>(null);

  return (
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
          {batches.map(({ batchNumber, stageId, receivedWeight, dispatchedWeight, steps }) => {
            const stage = stages.find(({ id }) => id === stageId);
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
      {batches.length === 0 && <p role="status">{getText('noResults')}</p>}
    </div>
  );
}

function formatWeight(weight: number): string {
  return weight > 0 ? `${weight} kg` : '–';
}
