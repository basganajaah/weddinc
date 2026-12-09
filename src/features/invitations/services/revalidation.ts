import { revalidatePath } from "next/cache";

export function revalidateInvitationPages(
  invitationId: string,
  slug: string,
) {
  revalidatePath("/admin");
  revalidatePath(`/admin/invitations/${invitationId}/edit`);
  revalidatePath(`/admin/invitations/${invitationId}/preview`);
  revalidatePath(`/admin/invitations/${invitationId}/events`);
  revalidatePath(`/admin/invitations/${invitationId}/media`);
  revalidatePath(`/invitation/${slug}`);
  revalidatePath(`/invitation/${slug}/guest/[token]`, "page");
}
