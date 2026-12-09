"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/authorization";
import { checkActiveTheme } from "@/features/themes/services/themes";
import { revalidateInvitationPages } from "./services/revalidation";
import type { createClient } from "@/lib/supabase/server";
import {
  createInvitation,
  getInvitationForEdit,
  updateInvitation,
} from "./services/invitations";
import {
  invitationFormSchema,
  invitationIdSchema,
} from "./schemas/invitation-schema";
import type { InvitationActionState } from "./types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const initialErrorMessage = "Please correct the highlighted fields.";
const databaseErrorMessage = "Unable to save this invitation. Please try again.";
const duplicateSlugMessage = "An invitation with this slug already exists.";

function getValidationState(
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
): InvitationActionState {
  const fieldErrors: NonNullable<InvitationActionState["fieldErrors"]> = {};

  for (const issue of issues) {
    const field = issue.path[0];

    if (
      (field === "title" || field === "slug" || field === "theme_id") &&
      !fieldErrors[field]
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return {
    status: "error",
    message: initialErrorMessage,
    fieldErrors,
  };
}

function getFormValues(formData: FormData) {
  return invitationFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    theme_id: formData.get("theme_id") ?? "",
  });
}

async function validateThemeSelection(
  supabase: SupabaseServerClient,
  themeId: string,
  retainedThemeId: string | null = null,
): Promise<"valid" | "unavailable" | "error"> {
  if (!themeId || themeId === retainedThemeId) {
    return "valid";
  }

  const result = await checkActiveTheme(supabase, themeId);

  if (result.status === "error") {
    return "error";
  }

  return result.status === "active" ? "valid" : "unavailable";
}

function getThemeValidationState(): InvitationActionState {
  return {
    status: "error",
    message: initialErrorMessage,
    fieldErrors: { theme_id: "Choose an active theme." },
  };
}

function getDatabaseErrorMessage(code: string) {
  return code === "23505" ? duplicateSlugMessage : databaseErrorMessage;
}

export async function createInvitationAction(
  previousState: InvitationActionState,
  formData: FormData,
): Promise<InvitationActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const parsed = getFormValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const themeValidation = await validateThemeSelection(
    supabase,
    parsed.data.theme_id,
  );

  if (themeValidation === "error") {
    return {
      status: "error",
      message: "Unable to verify the selected theme. Please try again.",
    };
  }

  if (themeValidation === "unavailable") {
    return getThemeValidationState();
  }

  const result = await createInvitation(supabase, {
    ...parsed.data,
    theme_id: parsed.data.theme_id || null,
  });

  if (!result.success) {
    return {
      status: "error",
      message: getDatabaseErrorMessage(result.code),
    };
  }

  revalidatePath("/admin");
  redirect("/admin?notice=created");
}

export async function updateInvitationAction(
  invitationId: string,
  previousState: InvitationActionState,
  formData: FormData,
): Promise<InvitationActionState> {
  void previousState;
  const { supabase } = await requireAdmin();
  const parsedId = invitationIdSchema.safeParse(invitationId);

  if (!parsedId.success) {
    return {
      status: "error",
      message: "This invitation could not be found.",
    };
  }

  const parsed = getFormValues(formData);

  if (!parsed.success) {
    return getValidationState(parsed.error.issues);
  }

  const existing = await getInvitationForEdit(supabase, parsedId.data);

  if (existing.status !== "found") {
    return {
      status: "error",
      message:
        existing.status === "not-found"
          ? "This invitation could not be found."
          : databaseErrorMessage,
    };
  }

  const themeValidation = await validateThemeSelection(
    supabase,
    parsed.data.theme_id,
    existing.invitation.theme_id,
  );

  if (themeValidation === "error") {
    return {
      status: "error",
      message: "Unable to verify the selected theme. Please try again.",
    };
  }

  if (themeValidation === "unavailable") {
    return getThemeValidationState();
  }

  const result = await updateInvitation(supabase, parsedId.data, {
    ...parsed.data,
    theme_id: parsed.data.theme_id || null,
  });

  if (!result.success) {
    return {
      status: "error",
      message:
        result.reason === "not-found"
          ? "This invitation could not be found."
          : getDatabaseErrorMessage(result.code),
    };
  }

  revalidateInvitationPages(parsedId.data, parsed.data.slug);

  if (
    existing.invitation.status === "published" &&
    existing.invitation.slug !== parsed.data.slug
  ) {
    revalidateInvitationPages(
      parsedId.data,
      existing.invitation.slug,
    );
  }

  redirect("/admin?notice=updated");
}
