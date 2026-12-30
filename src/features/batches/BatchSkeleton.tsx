import { Skeleton } from '../../components/Skeleton';
import { getText } from '../../lib/texts';

const STAGES = 5;
const ROWS = 5;

export function BatchSkeleton() {
  return (
    <div className="card batch-overview" role="status" aria-label={getText('loadingBatches')}>
      <Skeleton type="title" />
      <div className="batch-stages">
        {Array.from({ length: STAGES }, (_, index) => (
          <Skeleton key={index} type="tile" />
        ))}
      </div>
      {Array.from({ length: ROWS }, (_, index) => (
        <Skeleton key={index} />
      ))}
    </div>
  );
}
