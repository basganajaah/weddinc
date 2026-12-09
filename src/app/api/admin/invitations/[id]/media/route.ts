import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import { getAdminAccess } from "@/features/auth/authorization";
import {
  INVITATION_MEDIA_BUCKET,
  invitationMediaUploadSchema,
  MAX_INVITATION_IMAGE_SIZE,
  type InvitationImageType,
} from "@/features/media/schemas/media-schema";

function jsonError(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}

function detectImageType(
  bytes: Uint8Array,
): InvitationImageType | null {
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

function safeFileName(fileName: string) {
  return (
    fileName
      .replace(/\\/g, "/")
      .split("/")
      .pop()
      ?.replace(/[\u0000-\u001f\u007f]/g, "")
      .trim() ?? ""
  );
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
    console.error("Invitation media upload owner lookup failed", invitationError.code);
    return jsonError("Unable to verify this invitation.", 500);
  }

  if (!invitation) {
    return jsonError("This invitation could not be found.", 404);
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_INVITATION_IMAGE_SIZE * 2 + 1024 * 1024
  ) {
    return jsonError("Images must be 5 MB or smaller.", 413);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return jsonError("Choose a valid image file and try again.", 400);
  }

  const file = formData.get("file");
  const desktopFileEntry = formData.get("desktopFile");
  const desktopFile =
    desktopFileEntry instanceof File && desktopFileEntry.size > 0
      ? desktopFileEntry
      : null;

  if (!(file instanceof File)) {
    return jsonError("Choose an image file to upload.", 400);
  }

  async function validateImageFile(candidate: File) {
    if (candidate.size > MAX_INVITATION_IMAGE_SIZE) {
      return null;
    }

    const detectedType = detectImageType(
      new Uint8Array(await candidate.slice(0, 12).arrayBuffer()),
    );
    const fileType = candidate.type.toLowerCase();
    const fileName = safeFileName(candidate.name);
    const parsedUpload = invitationMediaUploadSchema.safeParse({
      invitationId: parsedInvitationId.data,
      fileName,
      fileType,
      fileSize: candidate.size,
    });

    if (!detectedType || detectedType !== fileType || !parsedUpload.success) {
      return null;
    }

    return {
      detectedType,
      fileName: parsedUpload.data.fileName,
      fileSize: parsedUpload.data.fileSize,
    };
  }

  const validatedMobile = await validateImageFile(file);
  if (!validatedMobile) {
    return jsonError(
      "Use a valid JPEG, PNG, or WebP image file no larger than 5 MB.",
      400,
    );
  }

  const validatedDesktop = desktopFile
    ? await validateImageFile(desktopFile)
    : null;
  if (desktopFile && !validatedDesktop) {
    return jsonError(
      "Use a valid JPEG, PNG, or WebP desktop image file no larger than 5 MB.",
      400,
    );
  }

  const extensionByType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  } as const;
  const filePath = `${parsedInvitationId.data}/${crypto.randomUUID()}.${extensionByType[validatedMobile.detectedType]}`;
  const desktopPath =
    desktopFile && validatedDesktop
      ? `${parsedInvitationId.data}/${crypto.randomUUID()}-desktop.${extensionByType[validatedDesktop.detectedType]}`
      : null;

  const { error: uploadError } = await access.supabase.storage
    .from(INVITATION_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: validatedMobile.detectedType,
      upsert: false,
    });

  if (uploadError) {
    console.error("Invitation media upload failed", uploadError.name);
    return jsonError("Unable to upload this image. Please try again.", 500);
  }

  if (desktopFile && desktopPath && validatedDesktop) {
    const { error: desktopUploadError } = await access.supabase.storage
      .from(INVITATION_MEDIA_BUCKET)
      .upload(desktopPath, desktopFile, {
        cacheControl: "3600",
        contentType: validatedDesktop.detectedType,
        upsert: false,
      });

    if (desktopUploadError) {
      console.error(
        "Invitation desktop media upload failed",
        desktopUploadError.name,
      );
      await access.supabase.storage
        .from(INVITATION_MEDIA_BUCKET)
        .remove([filePath]);
      return jsonError("Unable to upload this image. Please try again.", 500);
    }
  }

  const { data: mediaRecord, error: mediaInsertError } = await access.supabase
    .from("media")
    .insert({
      invitation_id: parsedInvitationId.data,
      file_name: validatedMobile.fileName,
      file_path: filePath,
      desktop_file_path: desktopPath,
      file_type: validatedMobile.detectedType,
      file_size: validatedMobile.fileSize,
    })
    .select("id")
    .maybeSingle();

  if (mediaInsertError || !mediaRecord) {
    if (mediaInsertError) {
      console.error("Invitation media metadata insert failed", mediaInsertError.code);
    } else {
      console.error("Invitation media metadata insert returned no record");
    }

    const uploadedPaths = desktopPath ? [filePath, desktopPath] : [filePath];
    const { error: cleanupError } = await access.supabase.storage
      .from(INVITATION_MEDIA_BUCKET)
      .remove(uploadedPaths);

    if (cleanupError) {
      console.error("Invitation media upload cleanup failed", cleanupError.name);
    }

    return jsonError("Unable to save this image. Please try again.", 500);
  }

  try {
    revalidateInvitationPages(parsedInvitationId.data, invitation.slug);
  } catch (revalidateError) {
    console.error("Invitation media revalidation failed", revalidateError);
  }

  return Response.json({
    success: true,
    message: "Image uploaded.",
  });
}
