export function buildPersonalizedGuestPath(
  invitationSlug: string,
  guestToken: string,
): string {
  return `/invitation/${encodeURIComponent(invitationSlug)}/guest/${encodeURIComponent(guestToken)}`;
}
