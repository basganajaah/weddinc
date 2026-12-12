import "server-only";

import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";
import { createInvitationMediaSignedUrls } from "@/features/media/services/media";
import { INVITATION_AUDIO_BUCKET } from "@/features/media/schemas/audio-schema";
import { hasCompleteMusicMetadata } from "@/features/invitations/schemas/settings-schema";
import { publicInvitationViewSchema } from "@/features/public-invitations/schemas/public-invitation-schema";
import type { PublicInvitation } from "@/features/public-invitations/schemas/public-invitation-schema";
import type { InvitationStatus } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const invitationStatusSchema = z.enum(["draft", "published", "archived"]);

export type InvitationPreviewResult =
  | {
      status: "found";
      invitationStatus: InvitationStatus;
      invitation: PublicInvitation;
    }
  | { status: "not-found" }
  | { status: "error"; validationIssues?: z.ZodIssue[] };

export async function getAdminInvitationPreview(
  supabase: SupabaseServerClient,
  invitationId: string,
): Promise<InvitationPreviewResult> {
  const { data: invitation, error: invitationError } = await supabase
    .from("invitations")
    .select("id, title, slug, status, theme_id, published_at")
    .eq("id", invitationId)
    .maybeSingle();

  if (invitationError) {
    console.error("Invitation preview lookup failed", invitationError.code);
    return { status: "error" };
  }

  if (!invitation) {
    return { status: "not-found" };
  }

  const parsedStatus = invitationStatusSchema.safeParse(invitation.status);

  if (!parsedStatus.success) {
    console.error("Invitation preview status validation failed");
    return { status: "error" };
  }

  const themeQuery = invitation.theme_id
    ? supabase
        .from("themes")
        .select("name, slug, description, thumbnail_path, configuration")
        .eq("id", invitation.theme_id)
        .maybeSingle()
    : Promise.resolve({ data: null, error: null });

  const [coupleResult, eventResult, settingsResult, themeResult] =
    await Promise.all([
      supabase
        .from("couples")
        .select(
          "groom_name, bride_name, groom_father_name, groom_mother_name, bride_father_name, bride_mother_name, groom_description, bride_description, groom_social_url, bride_social_url, groom_photo_path, bride_photo_path",
        )
        .eq("invitation_id", invitationId)
        .maybeSingle(),
      supabase
        .from("events")
        .select(
          "id, title, event_type, start_at, end_at, venue_name, address, maps_url",
        )
        .eq("invitation_id", invitationId)
        .order("start_at", { ascending: true }),
      supabase
        .from("invitation_settings")
        .select(
          "language, show_countdown, show_gallery, show_rsvp, show_wishes, show_gift, background_music_url, music_title, music_artist, music_lyric_excerpt, configuration",
        )
        .eq("invitation_id", invitationId)
        .maybeSingle(),
      themeQuery,
    ]);

  if (coupleResult.error || eventResult.error || settingsResult.error) {
    console.error(
      "Invitation preview content query failed",
      coupleResult.error?.code ??
        eventResult.error?.code ??
        settingsResult.error?.code,
    );
    return { status: "error" };
  }

  if (themeResult.error) {
    console.error(
      "Invitation preview theme query failed",
      themeResult.error.code,
    );
    return { status: "error" };
  }

  let media: Array<{
    file_name: string;
    file_path: string;
    desktop_file_path: string | null;
    file_type: string;
    file_size: string;
    created_at: string;
  }> = [];

  if (settingsResult.data?.show_gallery) {
    const { data, error } = await supabase
      .from("media")
      .select(
        "file_name, file_path, desktop_file_path, file_type, file_size, created_at",
      )
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Invitation preview media query failed", error.code);
      return { status: "error" };
    }

    media = (data ?? []).map((item) => ({
      ...item,
      desktop_file_path: item.desktop_file_path ?? null,
      file_size: String(item.file_size),
    }));
  }

  const desktopPathsWithIndex = media
    .map((item, index) => ({ index, path: item.desktop_file_path }))
    .filter((entry): entry is { index: number; path: string } =>
      Boolean(entry.path),
    );

  const couplePhotoEntries = [
    { index: 0, path: coupleResult.data?.groom_photo_path ?? null },
    { index: 1, path: coupleResult.data?.bride_photo_path ?? null },
  ].filter((entry): entry is { index: number; path: string } =>
    Boolean(entry.path),
  );

  const [signedUrls, signedDesktopUrls, signedCouplePhotoUrls] =
    await Promise.all([
      createInvitationMediaSignedUrls(
        supabase,
        media.map((item) => item.file_path),
      ),
      createInvitationMediaSignedUrls(
        supabase,
        desktopPathsWithIndex.map((entry) => entry.path),
      ),
      createInvitationMediaSignedUrls(
        supabase,
        couplePhotoEntries.map((entry) => entry.path),
      ),
    ]);

  if (!signedUrls.success || !signedDesktopUrls.success) {
    return { status: "error" };
  }

  const couplePhotoUrlByIndex = new Map<number, string>();
  if (signedCouplePhotoUrls.success) {
    couplePhotoEntries.forEach((entry, signedIndex) => {
      const signed = signedCouplePhotoUrls.urls[signedIndex];
      if (signed) {
        couplePhotoUrlByIndex.set(entry.index, signed);
      }
    });
  }

  const desktopUrlByIndex = new Map<number, string>();
  desktopPathsWithIndex.forEach((entry, signedIndex) => {
    desktopUrlByIndex.set(entry.index, signedDesktopUrls.urls[signedIndex]);
  });

  let backgroundMusicUrl: string | null = null;

  if (settingsResult.data?.background_music_url) {
    const { data: audioData, error: audioError } = await supabase.storage
      .from(INVITATION_AUDIO_BUCKET)
      .createSignedUrl(settingsResult.data.background_music_url, 60 * 60);

    if (audioError || !audioData?.signedUrl) {
      console.error(
        "Invitation preview audio signing failed",
        audioError?.message,
      );
    } else {
      backgroundMusicUrl = audioData.signedUrl;
    }
  }

  const hasCompleteMusic = settingsResult.data
    ? hasCompleteMusicMetadata({
        background_music_url: backgroundMusicUrl,
        music_title: settingsResult.data.music_title,
        music_artist: settingsResult.data.music_artist,
      })
    : false;

  const parsedInvitation = publicInvitationViewSchema.safeParse({
    invitation: {
      title: invitation.title,
      slug: invitation.slug,
      published_at: invitation.published_at,
      couple: coupleResult.data
        ? {
            groom_name: coupleResult.data.groom_name,
            bride_name: coupleResult.data.bride_name,
            groom_father_name: coupleResult.data.groom_father_name,
            groom_mother_name: coupleResult.data.groom_mother_name,
            bride_father_name: coupleResult.data.bride_father_name,
            bride_mother_name: coupleResult.data.bride_mother_name,
            groom_description: coupleResult.data.groom_description,
            bride_description: coupleResult.data.bride_description,
            groom_social_url: coupleResult.data.groom_social_url,
            bride_social_url: coupleResult.data.bride_social_url,
            groom_photo_url: couplePhotoUrlByIndex.get(0) ?? null,
            bride_photo_url: couplePhotoUrlByIndex.get(1) ?? null,
          }
        : null,
      events: eventResult.data ?? [],
      theme: themeResult.data,
      settings: settingsResult.data
        ? {
            ...settingsResult.data,
            background_music_url: backgroundMusicUrl,
            music_title: hasCompleteMusic
              ? settingsResult.data.music_title
              : null,
            music_artist: hasCompleteMusic
              ? settingsResult.data.music_artist
              : null,
            music_lyric_excerpt: hasCompleteMusic
              ? settingsResult.data.music_lyric_excerpt
              : null,
          }
        : null,
      media: media.map((item, index) => ({
        url: signedUrls.urls[index],
        desktopUrl: desktopUrlByIndex.get(index) ?? null,
        file_type: item.file_type,
        file_size: item.file_size,
        created_at: item.created_at,
      })),
      wishes: [],
    },
    guest: null,
  });

  if (!parsedInvitation.success) {
    console.error(
      "Invitation preview content validation failed:",
      parsedInvitation.error.flatten(),
    );
    return { status: "error", validationIssues: parsedInvitation.error.issues };
  }

  return {
    status: "found",
    invitationStatus: parsedStatus.data,
    invitation: parsedInvitation.data.invitation,
  };
}
