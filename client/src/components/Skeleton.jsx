// Skeleton.jsx - grey placeholder shapes shown while data loads.
// They keep the layout steady, so the page doesn't jump when data arrives.
export default function Skeleton({ width = '100%', height = 16, radius = 6, className = '' }) {
  return <span className={`skeleton ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

export function SkeletonRows({ rows = 4 }) {
  return (
    <div className="skeleton-rows" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row">
          <Skeleton width="38%" height={14} />
          <Skeleton width="22%" height={12} />
        </div>
      ))}
    </div>
  );
}
