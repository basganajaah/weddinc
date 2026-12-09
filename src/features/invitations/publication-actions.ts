"use server";

import { revalidateInvitationPages } from "./services/revalidation";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { coupleRecordSchema } from "@/features/couples/schemas/couple-schema";
import { checkActiveTheme } from "@/features/themes/services/themes";
import { invitationIdSchema } from "./schemas/invitation-schema";
import { getInvitationForEdit } from "./services/invitations";
import { evaluateInvitationPublishReadiness } from "./services/publication-readiness";

async function changeInvitationPublicationStatus(
  invitationId: string,
  targetStatus: "published" | "draft",
) {
  const { supabase } = await requireAdmin();
  const parsedId = invitationIdSchema.safeParse(invitationId);

  if (!parsedId.success) {
    redirect("/admin?notice=publication-error");
  }

  const editPath = `/admin/invitations/${parsedId.data}/edit`;
  const invitationResult = await getInvitationForEdit(
    supabase,
    parsedId.data,
  );

  if (invitationResult.status !== "found") {
    redirect(
      invitationResult.status === "not-found"
        ? "/admin?notice=publication-error"
        : `${editPath}?notice=publication-error`,
    );
  }

  const invitation = invitationResult.invitation;

  if (invitation.status === "archived") {
    redirect(`${editPath}?notice=archived`);
  }

  if (targetStatus === "published") {
    if (invitation.status !== "draft") {
      redirect(`${editPath}?notice=status-changed`);
    }

    const [coupleResult, themeResult] = await Promise.all([
      supabase
        .from("couples")
        .select(
          "groom_name, bride_name, groom_description, bride_description, groom_social_url, bride_social_url",
        )
        .eq("invitation_id", parsedId.data)
        .maybeSingle(),
      invitation.theme_id
        ? checkActiveTheme(supabase, invitation.theme_id)
        : Promise.resolve({ status: "unavailable" as const }),
    ]);

    if (coupleResult.error) {
      console.error("Publish readiness couple query failed", coupleResult.error.code);
      redirect(`${editPath}?notice=publication-error`);
    }

    if (themeResult.status === "error") {
      redirect(`${editPath}?notice=publication-error`);
    }

    const parsedCouple = coupleResult.data
      ? coupleRecordSchema.safeParse(coupleResult.data)
      : null;

    if (parsedCouple && !parsedCouple.success) {
      console.error("Publish readiness couple validation failed");
      redirect(`${editPath}?notice=publication-error`);
    }

    const readiness = evaluateInvitationPublishReadiness(
      invitation,
      parsedCouple?.data ?? null,
      themeResult.status === "active",
    );

    if (!readiness.ready) {
      redirect(`${editPath}?notice=not-ready`);
    }
  } else if (invitation.status !== "published") {
    redirect(`${editPath}?notice=status-changed`);
  }

  const { data, error } = await supabase.rpc(
    "set_invitation_publication_status",
    {
      p_invitation_id: parsedId.data,
      p_target_status: targetStatus,
    },
  );

  if (error) {
    console.error("Invitation publication status update failed", error.code);
    redirect(
      error.code === "23514"
        ? `${editPath}?notice=not-ready`
        : `${editPath}?notice=publication-error`,
    );
  }

  if (typeof data !== "string" || data.length === 0) {
    redirect(`${editPath}?notice=status-changed`);
  }

  revalidateInvitationPages(parsedId.data, data);
  redirect(
    `${editPath}?notice=${targetStatus === "published" ? "published" : "unpublished"}`,
  );
}

export async function publishInvitationAction(
  invitationId: string,
  formData: FormData,
) {
  void formData;
  await changeInvitationPublicationStatus(invitationId, "published");
}

export async function unpublishInvitationAction(
  invitationId: string,
  formData: FormData,
) {
  void formData;
  await changeInvitationPublicationStatus(invitationId, "draft");
}
