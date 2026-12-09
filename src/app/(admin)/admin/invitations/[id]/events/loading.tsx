export default function InvitationEventsLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading events"
      className="space-y-8"
    >
      <span className="sr-only">Loading events</span>
      <div className="space-y-3">
        <div className="h-4 w-40 rounded-control bg-surface-muted motion-safe:animate-pulse" />
        <div className="h-10 w-56 rounded-control bg-surface-muted motion-safe:animate-pulse" />
      </div>
      <div className="h-36 rounded-card border border-border bg-surface motion-safe:animate-pulse" />
    </section>
  );
}
