import { getText } from '../../lib/texts';
import './FormSkeleton.scss';

// Shown while the form definition loads, so the page does not jump when it arrives.
export function FormSkeleton() {
  return (
    <div className="card" role="status" aria-label={getText('loadingForm')}>
      <div className="skeleton skeleton-title" />
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}
