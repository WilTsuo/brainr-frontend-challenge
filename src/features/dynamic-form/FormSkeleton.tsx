import { Skeleton } from '../../components/Skeleton';
import { getText } from '../../lib/texts';

export function FormSkeleton() {
  return (
    <div className="card" role="status" aria-label={getText('loadingForm')}>
      <Skeleton type="title" />
      <Skeleton />
      <Skeleton />
      <Skeleton />
    </div>
  );
}
