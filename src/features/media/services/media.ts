import "server-only";

import type { createClient } from "@/lib/supabase/server";
import {
  INVITATION_MEDIA_BUCKET,
  invitationMediaRecordSchema,
  type InvitationMediaItem,
} from "../schemas/media-schema";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const signedUrlLifetimeSeconds = 60 * 60;

export async function createInvitationMediaSignedUrls(
  supabase: SupabaseServerClient,
  paths: readonly string[],
): Promise<{ success: true; urls: string[] } | { success: false }> {
  if (paths.length === 0) {
    return { success: true, urls: [] };
  }

  const { data, error } = await supabase.storage
    .from(INVITATION_MEDIA_BUCKET)
    .createSignedUrls([...paths], signedUrlLifetimeSeconds);

  if (error) {
    console.error("Invitation media URL signing failed", { status: error.status, message: error.message, name: error.name });
    return { success: false };
  }

  const urls = data?.map((item) => item.signedUrl);

  if (
    !urls ||
    urls.length !== paths.length ||
    urls.some((url) => !url || url.length === 0)
  ) {
    console.error("Invitation media URL signing returned incomplete results");
    return { success: false };
  }

  return {
    success: true,
    urls: urls.filter((url): url is string => typeof url === "string"),
  };
}

export async function listInvitationMedia(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<
  | { status: "success"; media: InvitationMediaItem[] }
  | { status: "error" }
> {
  const { data, error } = await supabase
    .from("media")
    .select("id, file_name, file_path, file_type, file_size, created_at")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Invitation media list query failed", error.code);
    return { status: "error" };
  }

  const parsedMedia = invitationMediaRecordSchema.array().safeParse(data ?? []);

  if (!parsedMedia.success) {
    console.error("Invitation media list validation failed");
    return { status: "error" };
  }

  const signedUrls = await createInvitationMediaSignedUrls(
    supabase,
    parsedMedia.data.map((item) => item.file_path),
  );

  if (!signedUrls.success) {
    return { status: "error" };
  }

  return {
    status: "success",
    media: parsedMedia.data.map((item, index) => ({
      id: item.id,
      fileName: item.file_name,
      fileType: item.file_type,
      fileSize: item.file_size,
      createdAt: item.created_at,
      url: signedUrls.urls[index],
    })),
  };
}
