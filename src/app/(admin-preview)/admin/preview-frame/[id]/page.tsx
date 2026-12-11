import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { buildAdminPreviewSlots } from "@/features/invitations/components/admin-preview-slots";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { getAdminInvitationPreview } from "@/features/invitations/services/invitation-preview";
import { InvitationExperience } from "@/features/themes/engines/invitation-experience";

type AdminPreviewFramePageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminPreviewFramePage({
  params,
}: AdminPreviewFramePageProps) {
  const [{ id }, { supabase }] = await Promise.all([params, requireAdmin()]);
  const parsedId = invitationIdSchema.safeParse(id);

  if (!parsedId.success) {
    notFound();
  }

  const result = await getAdminInvitationPreview(supabase, parsedId.data);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return (
      <div
        className="flex min-h-dvh items-center justify-center bg-background p-6 text-center text-sm text-destructive"
        role="alert"
      >
        Preview unavailable. Saved invitation content could not be loaded.
      </div>
    );
  }

  const { rsvpContent, wishesContent } = buildAdminPreviewSlots(
    result.invitation,
  );

  return (
    <div className="h-dvh w-full overflow-hidden">
      <InvitationExperience
        guest={null}
        invitation={result.invitation}
        mode="admin-preview"
        rsvpContent={rsvpContent}
        wishesContent={wishesContent}
      />
    </div>
  );
}
