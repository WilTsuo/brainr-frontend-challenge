import { formatDateTime } from '../../lib/date';
import type { BatchStep } from './batchesApi';
import './BatchSteps.scss';

interface BatchStepsProps {
  steps: BatchStep[];
}

export function BatchSteps({ steps }: BatchStepsProps) {
  return (
    <ol className="batch-steps">
      {steps.map(({ id, label, createdAt, detail }) => (
        <li key={id}>
          <strong>{label}</strong>
          {detail && <span>{detail}</span>}
          <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
        </li>
      ))}
    </ol>
  );
}
