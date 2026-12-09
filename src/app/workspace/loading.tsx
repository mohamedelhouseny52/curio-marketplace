export default function Loading() {
  return <div aria-busy="true" aria-label="Loading workspace" role="status">
    <div className="skeleton skeleton-heading mb-6" /><div className="metric-grid">
      {Array.from({ length: 4 }, (_, i) => <div className="skeleton min-h-28" key={i} />)}
    </div>
    <div className="skeleton min-h-72 mt-6" />
  </div>;
}
