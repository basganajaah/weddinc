import { getAdminAccess } from "@/features/auth/authorization";
import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import {
  INVITATION_MEDIA_BUCKET,
  MAX_INVITATION_IMAGE_SIZE,
  type InvitationImageType,
} from "@/features/media/schemas/media-schema";

function jsonError(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}

function detectImageType(bytes: Uint8Array): InvitationImageType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

const extensionByType: Record<InvitationImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type CouplePhotoRole = "groom" | "bride";

function parseRole(value: FormDataEntryValue | string | null): CouplePhotoRole | null {
  return value === "groom" || value === "bride" ? value : null;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return jsonError("This upload request is not allowed.", 403);
  }

  const { id } = await params;
  const access = await getAdminAccess();
  if (access.status === "unauthenticated") {
    return jsonError("Administrator sign-in is required.", 401);
  }
  if (access.status === "forbidden") {
    return jsonError("This invitation could not be found.", 404);
  }
  if (access.status === "error") {
    return jsonError("Unable to verify administrator access.", 500);
  }

  const parsedInvitationId = invitationIdSchema.safeParse(id);
  if (!parsedInvitationId.success) {
    return jsonError("This invitation could not be found.", 404);
  }

  const { data: invitation, error: invitationError } = await access.supabase
    .from("invitations")
    .select("id, slug")
    .eq("id", parsedInvitationId.data)
    .maybeSingle();

  if (invitationError) {
    console.error("Couple photo invitation lookup failed", invitationError.code);
    return jsonError("Unable to verify this invitation.", 500);
  }
  if (!invitation) {
    return jsonError("This invitation could not be found.", 404);
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_INVITATION_IMAGE_SIZE + 512 * 1024
  ) {
    return jsonError("Profile photos must be 5 MB or smaller.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Choose a valid image file and try again.", 400);
  }

  const role = parseRole(formData.get("role"));
  const file = formData.get("file");

  if (!role) {
    return jsonError("Choose groom or bride for the profile photo.", 400);
  }
  if (!(file instanceof File) || file.size === 0) {
    return jsonError("Choose an image file to upload.", 400);
  }
  if (file.size > MAX_INVITATION_IMAGE_SIZE) {
    return jsonError("Profile photos must be 5 MB or smaller.", 400);
  }

  const detectedType = detectImageType(
    new Uint8Array(await file.slice(0, 12).arrayBuffer()),
  );
  const declaredType = file.type.toLowerCase();
  if (!detectedType || detectedType !== declaredType) {
    return jsonError("Use a valid JPEG, PNG, or WebP image file.", 400);
  }

  const column = role === "groom" ? "groom_photo_path" : "bride_photo_path";
  const { data: existingCouple } = await access.supabase
    .from("couples")
    .select("groom_photo_path, bride_photo_path")
    .eq("invitation_id", parsedInvitationId.data)
    .maybeSingle();

  const previousPath =
    role === "groom"
      ? existingCouple?.groom_photo_path ?? null
      : existingCouple?.bride_photo_path ?? null;

  const filePath = `${parsedInvitationId.data}/couple/${role}-${crypto.randomUUID()}.${extensionByType[detectedType]}`;

  const { error: uploadError } = await access.supabase.storage
    .from(INVITATION_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: detectedType,
      upsert: false,
    });

  if (uploadError) {
    console.error("Couple profile photo upload failed", uploadError.name);
    return jsonError("Unable to upload this photo. Please try again.", 500);
  }

  if (existingCouple) {
    const { error: updateError } = await access.supabase
      .from("couples")
      .update({ [column]: filePath })
      .eq("invitation_id", parsedInvitationId.data);

    if (updateError) {
      console.error("Couple profile photo DB update failed", updateError.code);
      await access.supabase.storage
        .from(INVITATION_MEDIA_BUCKET)
        .remove([filePath]);
      return jsonError("Unable to save this photo. Please try again.", 500);
    }

    if (previousPath && previousPath !== filePath) {
      await access.supabase.storage
        .from(INVITATION_MEDIA_BUCKET)
        .remove([previousPath]);
    }
  }

  const { data: signedData } = await access.supabase.storage
    .from(INVITATION_MEDIA_BUCKET)
    .createSignedUrl(filePath, 60 * 60);

  try {
    revalidateInvitationPages(parsedInvitationId.data, invitation.slug);
  } catch (revalidateError) {
    console.error("Couple photo revalidation failed", revalidateError);
  }

  return Response.json({
    success: true,
    filePath,
    previewUrl: signedData?.signedUrl ?? null,
    message: "Profile photo uploaded.",
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return jsonError("This request is not allowed.", 403);
  }

  const { id } = await params;
  const access = await getAdminAccess();
  if (access.status === "unauthenticated") {
    return jsonError("Administrator sign-in is required.", 401);
  }
  if (access.status === "forbidden") {
    return jsonError("This invitation could not be found.", 404);
  }
  if (access.status === "error") {
    return jsonError("Unable to verify administrator access.", 500);
  }

  const parsedInvitationId = invitationIdSchema.safeParse(id);
  if (!parsedInvitationId.success) {
    return jsonError("This invitation could not be found.", 404);
  }

  const url = new URL(request.url);
  const role = parseRole(url.searchParams.get("role"));
  if (!role) {
    return jsonError("Choose groom or bride.", 400);
  }

  const { data: invitation } = await access.supabase
    .from("invitations")
    .select("id, slug")
    .eq("id", parsedInvitationId.data)
    .maybeSingle();

  if (!invitation) {
    return jsonError("This invitation could not be found.", 404);
  }

  const column = role === "groom" ? "groom_photo_path" : "bride_photo_path";
  const { data: existingCouple } = await access.supabase
    .from("couples")
    .select("groom_photo_path, bride_photo_path")
    .eq("invitation_id", parsedInvitationId.data)
    .maybeSingle();

  const currentPath =
    role === "groom"
      ? existingCouple?.groom_photo_path ?? null
      : existingCouple?.bride_photo_path ?? null;

  if (existingCouple) {
    const { error: updateError } = await access.supabase
      .from("couples")
      .update({ [column]: null })
      .eq("invitation_id", parsedInvitationId.data);

    if (updateError) {
      console.error("Couple profile photo removal failed", updateError.code);
      return jsonError("Unable to remove this photo. Please try again.", 500);
    }
  }

  if (currentPath) {
    await access.supabase.storage
      .from(INVITATION_MEDIA_BUCKET)
      .remove([currentPath]);
  }

  try {
    revalidateInvitationPages(parsedInvitationId.data, invitation.slug);
  } catch (revalidateError) {
    console.error("Couple photo removal revalidation failed", revalidateError);
  }

  return Response.json({
    success: true,
    message: "Profile photo removed.",
  });
}
