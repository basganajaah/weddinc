export default function InvitationRsvpsLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading RSVP responses"
      className="space-y-8"
    >
      <span className="sr-only">Loading RSVP responses</span>
      <div className="space-y-3">
        <div className="h-4 w-40 rounded-control bg-surface-muted motion-safe:animate-pulse" />
        <div className="h-10 w-56 rounded-control bg-surface-muted motion-safe:animate-pulse" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            aria-hidden="true"
            className="h-24 rounded-card border border-border bg-surface motion-safe:animate-pulse"
            key={index}
          />
        ))}
      </div>
      <div className="h-36 rounded-card border border-border bg-surface motion-safe:animate-pulse" />
    </section>
  );
}
