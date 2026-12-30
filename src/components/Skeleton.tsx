import './Skeleton.scss';

interface SkeletonProps {
  type?: 'line' | 'title' | 'tile';
}

// A grey shape in the place of something that is still loading, so the page does not jump when it arrives.
export function Skeleton({ type = 'line' }: SkeletonProps) {
  return <div className={`skeleton skeleton-${type}`} />;
}
