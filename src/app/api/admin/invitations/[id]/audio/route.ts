import { invitationIdSchema } from "@/features/invitations/schemas/invitation-schema";
import { revalidateInvitationPages } from "@/features/invitations/services/revalidation";
import { getAdminAccess } from "@/features/auth/authorization";
import {
  INVITATION_AUDIO_BUCKET,
  invitationAudioUploadSchema,
  MAX_INVITATION_AUDIO_SIZE,
  type InvitationAudioType,
} from "@/features/media/schemas/audio-schema";

function jsonError(message: string, status: number) {
  return Response.json({ success: false, message }, { status });
}

function detectAudioType(bytes: Uint8Array): InvitationAudioType | null {
  // MP3: ID3 metadata header or MPEG audio frame sync.
  if (
    bytes.length >= 3 &&
    (String.fromCharCode(...bytes.slice(0, 3)) === "ID3" ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0))
  ) {
    return "audio/mpeg";
  }

  // WAV: RIFF....WAVE
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WAVE"
  ) {
    return "audio/wav";
  }

  // OGG: OggS
  if (
    bytes.length >= 4 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "OggS"
  ) {
    return "audio/ogg";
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
    console.error(
      "Invitation audio upload owner lookup failed",
      invitationError.code,
    );
    return jsonError("Unable to verify this invitation.", 500);
  }

  if (!invitation) {
    return jsonError("This invitation could not be found.", 404);
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_INVITATION_AUDIO_SIZE + 1024 * 1024
  ) {
    return jsonError("Audio files must be 5 MB or smaller.", 413);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return jsonError("Choose a valid audio file and try again.", 400);
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return jsonError("Choose an audio file to upload.", 400);
  }

  if (file.size > MAX_INVITATION_AUDIO_SIZE) {
    return jsonError("Audio files must be 5 MB or smaller.", 400);
  }

  const detectedType = detectAudioType(
    new Uint8Array(await file.slice(0, 12).arrayBuffer()),
  );
  const fileType = file.type.toLowerCase();
  const fileName = safeFileName(file.name);

  const parsedUpload = invitationAudioUploadSchema.safeParse({
    invitationId: parsedInvitationId.data,
    fileName,
    fileType,
    fileSize: file.size,
  });

  if (!detectedType || detectedType !== fileType || !parsedUpload.success) {
    return jsonError(
      "Use a valid MP3, WAV, or OGG audio file no larger than 5 MB.",
      400,
    );
  }

  const extensionByType = {
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/ogg": "ogg",
  } as const;

  const filePath = `${parsedUpload.data.invitationId}/${crypto.randomUUID()}.${extensionByType[detectedType]}`;

  const { error: uploadError } = await access.supabase.storage
    .from(INVITATION_AUDIO_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: detectedType,
      upsert: false,
    });

  if (uploadError) {
    console.error("Invitation audio upload failed", uploadError.name);
    return jsonError(
      "Unable to upload this audio file. Please try again.",
      500,
    );
  }

  revalidateInvitationPages(parsedUpload.data.invitationId, invitation.slug);

  return Response.json({
    success: true,
    message: "Audio uploaded.",
    filePath,
    fileName: parsedUpload.data.fileName,
  });
}
