export default function LoadingEditInvitationPage() {
  return (
    <section aria-busy="true" aria-labelledby="edit-invitation-loading-title">
      <h1 className="sr-only" id="edit-invitation-loading-title">
        Loading invitation form
      </h1>
      <p className="sr-only" role="status">
        Loading invitation details and themes.
      </p>
      <div
        aria-hidden="true"
        className="mx-auto h-96 w-full max-w-3xl animate-pulse rounded-card border border-border bg-surface"
      />
    </section>
  );
}
