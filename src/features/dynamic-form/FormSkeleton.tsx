import './FormSkeleton.scss';

// Shown while the form definition loads, so the page does not jump when it arrives.
export function FormSkeleton() {
  return (
    <div className="card" role="status" aria-label="Loading form">
      <div className="skeleton skeleton-title" />
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  );
}
