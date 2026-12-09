import { PublicInvitationPage } from "@/features/public-invitations/components/public-invitation-page";

export default async function InvitationRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <PublicInvitationPage slug={slug} />;
}
