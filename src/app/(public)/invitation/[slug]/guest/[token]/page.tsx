import { PublicInvitationPage } from "@/features/public-invitations/components/public-invitation-page";

export default async function PersonalizedInvitationRoute({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;

  return <PublicInvitationPage slug={slug} guestToken={token} />;
}
