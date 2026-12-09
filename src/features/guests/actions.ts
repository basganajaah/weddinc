"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import type { createClient } from "@/lib/supabase/server";
import {
  createInvitationGuest,
  getInvitationGuest,
  getInvitationGuestWhatsAppDetails,
  getInvitationGuestToken,
  listInvitationGuestsForExport,
  updateInvitationGuest,
  updateInvitationGuestDistributionStatus,
} from "./services/guests";
import {
  guestDistributionStatusSchema,
  guestFormSchema,
  guestIdSchema,
} from "./schemas/guest-schema";
import { buildPersonalizedGuestPath } from "./personalized-guest-link";
import type {
  GuestActionState,
  GuestCsvExportResult,
  GuestDistributionActionResult,
  GuestDistributionStatus,
  GuestFormField,
  PersonalizedGuestLinkResult,
  WhatsAppInvitationDetailsResult,
} from "./types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const validationMessage = "Please correct the highlighted fields.";
const databaseMessage = "Unable to save this guest. Please try again.";
const missingInvitationMessage =
  "This invitation could not be found. Please return to the invitation list.";
const missingGuestMessage =
  "This guest could not be found for the selected invitation.";

function isGuestFormField(field: string): field is GuestFormField {
  return field === "name" || field === "category" || field === "phoneNumber";
}

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): GuestActionState {
  const fieldErrors: NonNullable<GuestActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (
      typeof field === "string" &&
      isGuestFormField(field) &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    status: "error",
    message: validationMessage,
    fieldErrors,
  };
}

function getGuestValues(formData: FormData) {
  return guestFormSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category") ?? "",
    phoneNumber: formData.get("phoneNumber") ?? "",
  });
}

function toMutationValues(
  values: ReturnType<typeof guestFormSchema.parse>,
): { name: string; category: string | null; phoneNumber: string | null } {
  return {
    name: values.name,
    category: values.category || null,
    phoneNumber: values.phoneNumber,
  };
}

async function validateInvitation(
  supabase: SupabaseServerClient,
  invitationId: string,
) {
  const parsedId = invitationIdSchema.safeParse(invitationId);

  if (!parsedId.success) {
    return { status: "not-found" as const };
  }

  const invitation = await getInvitationForEdit(supabase, parsedId.data);

  if (invitation.status === "found") {
    return {
      status: "found" as const,
      id: parsedId.data,
      slug: invitation.invitation.slug,
      title: invitation.invitation.title,
    };
  }

  return { status: invitation.status };
}

function getInvitationValidationError(status: string): GuestActionState {
  return {
    status: "error",
    message:
      status === "error"
        ? "Unable to verify this invitation. Please try again."
        : missingInvitationMessage,
  };
}

function getDatabaseMessage(code: string) {
  return code === "23503" ? missingInvitationMessage : databaseMessage;
}

export async function createInvitationGuestAction(
  invitationId: string,
  previousState: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return getInvitationValidationError(invitation.status);
  }

  const parsed = getGuestValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const result = await createInvitationGuest(
    supabase,
    invitation.id,
    toMutationValues(parsed.data),
  );

  if (!result.success) {
    return {
      status: "error",
      message:
        result.reason === "not-found"
          ? missingInvitationMessage
          : getDatabaseMessage(result.code),
    };
  }

  const guestsPath = `/admin/invitations/${invitation.id}/guests`;
  revalidatePath(guestsPath);
  redirect(`${guestsPath}?notice=created`);
}

export async function updateInvitationGuestAction(
  invitationId: string,
  guestId: string,
  previousState: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return getInvitationValidationError(invitation.status);
  }

  const parsedGuestId = guestIdSchema.safeParse(guestId);

  if (!parsedGuestId.success) {
    return { status: "error", message: missingGuestMessage };
  }

  const existingGuest = await getInvitationGuest(
    supabase,
    invitation.id,
    parsedGuestId.data,
  );

  if (existingGuest.status !== "found") {
    return {
      status: "error",
      message:
        existingGuest.status === "error"
          ? "Unable to verify this guest. Please try again."
          : missingGuestMessage,
    };
  }

  const parsed = getGuestValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const result = await updateInvitationGuest(
    supabase,
    invitation.id,
    parsedGuestId.data,
    toMutationValues(parsed.data),
  );

  if (!result.success) {
    return {
      status: "error",
      message:
        result.reason === "not-found"
          ? missingGuestMessage
          : getDatabaseMessage(result.code),
    };
  }

  const guestsPath = `/admin/invitations/${invitation.id}/guests`;
  revalidatePath(guestsPath);
  revalidatePath(`${guestsPath}/${parsedGuestId.data}/edit`);
  redirect(`${guestsPath}?notice=updated`);
}

export async function updateGuestDistributionStatusAction(
  invitationId: string,
  guestId: string,
  status: GuestDistributionStatus,
): Promise<GuestDistributionActionResult> {
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return {
      success: false,
      message:
        invitation.status === "error"
          ? "Unable to verify this invitation. Please try again."
          : missingInvitationMessage,
    };
  }

  const parsedGuestId = guestIdSchema.safeParse(guestId);
  const parsedStatus = guestDistributionStatusSchema.safeParse(status);

  if (!parsedGuestId.success) {
    return { success: false, message: missingGuestMessage };
  }

  if (!parsedStatus.success) {
    return {
      success: false,
      message: "This distribution status is not supported.",
    };
  }

  const existingGuest = await getInvitationGuest(
    supabase,
    invitation.id,
    parsedGuestId.data,
  );

  if (existingGuest.status !== "found") {
    return {
      success: false,
      message:
        existingGuest.status === "error"
          ? "Unable to verify this guest. Please try again."
          : missingGuestMessage,
    };
  }

  const result = await updateInvitationGuestDistributionStatus(
    supabase,
    invitation.id,
    parsedGuestId.data,
    parsedStatus.data,
  );

  if (!result.success) {
    return {
      success: false,
      message:
        result.reason === "not-found"
          ? missingGuestMessage
          : "Unable to update this guest's distribution status. Please try again.",
    };
  }

  revalidatePath(`/admin/invitations/${invitation.id}/guests`);
  return { success: true };
}

export async function getWhatsAppInvitationDetailsAction(
  invitationId: string,
  guestId: string,
): Promise<WhatsAppInvitationDetailsResult> {
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return {
      success: false,
      message:
        invitation.status === "error"
          ? "Unable to verify this invitation. Please try again."
          : missingInvitationMessage,
    };
  }

  const parsedGuestId = guestIdSchema.safeParse(guestId);

  if (!parsedGuestId.success) {
    return { success: false, message: missingGuestMessage };
  }

  const guest = await getInvitationGuestWhatsAppDetails(
    supabase,
    invitation.id,
    parsedGuestId.data,
  );

  if (guest.status !== "found") {
    return {
      success: false,
      message:
        guest.status === "error"
          ? "Unable to load the invitation message details. Please try again."
          : guest.status === "missing-phone"
            ? "Add a valid Indonesian phone number to this guest first."
            : missingGuestMessage,
    };
  }

  return {
    success: true,
    phoneNumber: guest.guest.phoneNumber,
    guestName: guest.guest.name,
    invitationTitle: invitation.title,
    groomName: guest.couple?.groomName ?? null,
    brideName: guest.couple?.brideName ?? null,
    personalizedPath: buildPersonalizedGuestPath(
      invitation.slug,
      guest.guest.token,
    ),
  };
}

export async function exportInvitationGuestsCsvAction(
  invitationId: string,
): Promise<GuestCsvExportResult> {
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return {
      success: false,
      message:
        invitation.status === "error"
          ? "Unable to verify this invitation. Please try again."
          : missingInvitationMessage,
    };
  }

  const result = await listInvitationGuestsForExport(supabase, invitation.id);

  if (result.status === "error") {
    return {
      success: false,
      message: "Unable to export this guest list. Please try again.",
    };
  }

  return {
    success: true,
    filename: `guests-${invitation.slug}.csv`,
    guests: result.guests.map((guest) => ({
      name: guest.name,
      phoneNumber: guest.phoneNumber,
      category: guest.category,
      distributionStatus: guest.distributionStatus,
      personalizedPath: buildPersonalizedGuestPath(
        invitation.slug,
        guest.token,
      ),
    })),
  };
}

export async function getPersonalizedGuestLinkAction(
  invitationId: string,
  guestId: string,
): Promise<PersonalizedGuestLinkResult> {
  const { supabase } = await requireAdmin();
  const invitation = await validateInvitation(supabase, invitationId);

  if (invitation.status !== "found") {
    return {
      success: false,
      message:
        invitation.status === "error"
          ? "Unable to verify this invitation. Please try again."
          : missingInvitationMessage,
    };
  }

  const parsedGuestId = guestIdSchema.safeParse(guestId);

  if (!parsedGuestId.success) {
    return { success: false, message: missingGuestMessage };
  }

  const guest = await getInvitationGuestToken(
    supabase,
    invitation.id,
    parsedGuestId.data,
  );

  if (guest.status !== "found") {
    return {
      success: false,
      message:
        guest.status === "error"
          ? "Unable to load this guest link. Please try again."
          : missingGuestMessage,
    };
  }

  return {
    success: true,
    path: buildPersonalizedGuestPath(invitation.slug, guest.token),
  };
}
