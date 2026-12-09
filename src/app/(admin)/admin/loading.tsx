export default function AdminLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading dashboard"
      className="space-y-8"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="space-y-3">
        <div className="h-4 w-40 rounded-control bg-surface-muted motion-safe:animate-pulse" />
        <div className="h-10 w-56 rounded-control bg-surface-muted motion-safe:animate-pulse" />
        <div className="h-5 w-80 max-w-full rounded-control bg-surface-muted motion-safe:animate-pulse" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            className="h-28 rounded-card border border-border bg-surface motion-safe:animate-pulse"
            key={index}
          />
        ))}
      </div>
      <div className="h-40 rounded-card border border-border bg-surface motion-safe:animate-pulse" />
      <div className="h-28 rounded-card border border-border bg-surface motion-safe:animate-pulse" />
    </section>
  );
}
