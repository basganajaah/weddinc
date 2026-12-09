"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { getInvitationForEdit } from "@/features/invitations/services/invitations";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import {
  createInvitationEvent,
  updateInvitationEvent,
} from "./services/events";
import { eventFormSchema, eventIdSchema } from "./schemas/event-schema";
import type {
  EventActionState,
  EventFormField,
  EventMutationValues,
} from "./types";

const validationMessage = "Please correct the highlighted fields.";
const databaseMessage = "Unable to save this event. Please try again.";
const missingInvitationMessage =
  "This invitation could not be found. Please return to the invitation list.";

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): EventActionState {
  const fieldErrors: NonNullable<EventActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (typeof field === "string" && isEventFormField(field) && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    status: "error",
    message: validationMessage,
    fieldErrors,
  };
}

function isEventFormField(field: string): field is EventFormField {
  return (
    field === "title" ||
    field === "event_type" ||
    field === "start_at" ||
    field === "end_at" ||
    field === "venue_name" ||
    field === "address" ||
    field === "maps_url"
  );
}

function getEventValues(formData: FormData) {
  return eventFormSchema.safeParse({
    title: formData.get("title"),
    event_type: formData.get("event_type"),
    start_at: formData.get("start_at"),
    end_at: formData.get("end_at"),
    venue_name: formData.get("venue_name"),
    address: formData.get("address"),
    maps_url: formData.get("maps_url"),
  });
}

function toMutationValues(
  values: ReturnType<typeof eventFormSchema.parse>,
): EventMutationValues {
  return {
    ...values,
    end_at: values.end_at || null,
    maps_url: values.maps_url || null,
  };
}

function getDatabaseMessage(code: string) {
  if (code === "23503") {
    return missingInvitationMessage;
  }

  if (code === "23514") {
    return "Please check the event date and time values.";
  }

  return databaseMessage;
}

async function validateInvitation(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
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
    };
  }

  return { status: invitation.status };
}

export async function createInvitationEventAction(
  invitationId: string,
  previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const invitationResult = await validateInvitation(
    supabase,
    invitationId,
  );

  if (invitationResult.status !== "found") {
    if (invitationResult.status === "error") {
      return {
        status: "error",
        message: "Unable to verify this invitation. Please try again.",
      };
    }

    return { status: "error", message: missingInvitationMessage };
  }

  const parsed = getEventValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const result = await createInvitationEvent(
    supabase,
    invitationResult.id,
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

  revalidateInvitationPages(invitationResult.id, invitationResult.slug);
  redirect(`/admin/invitations/${invitationResult.id}/events?notice=created`);
}

export async function updateInvitationEventAction(
  invitationId: string,
  eventId: string,
  previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const invitationResult = await validateInvitation(
    supabase,
    invitationId,
  );
  const parsedEventId = eventIdSchema.safeParse(eventId);

  if (invitationResult.status !== "found") {
    if (invitationResult.status === "error") {
      return {
        status: "error",
        message: "Unable to verify this invitation. Please try again.",
      };
    }

    return { status: "error", message: missingInvitationMessage };
  }

  if (!parsedEventId.success) {
    return { status: "error", message: "This event could not be found." };
  }

  const parsed = getEventValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const result = await updateInvitationEvent(
    supabase,
    invitationResult.id,
    parsedEventId.data,
    toMutationValues(parsed.data),
  );

  if (!result.success) {
    return {
      status: "error",
      message:
        result.reason === "not-found"
          ? "This event could not be found for the selected invitation."
          : getDatabaseMessage(result.code),
    };
  }

  const eventsPath = `/admin/invitations/${invitationResult.id}/events`;
  revalidateInvitationPages(invitationResult.id, invitationResult.slug);
  revalidatePath(`${eventsPath}/${parsedEventId.data}/edit`);
  redirect(`${eventsPath}?notice=updated`);
}
