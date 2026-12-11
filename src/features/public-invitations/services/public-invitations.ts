import "server-only";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createInvitationMediaSignedUrls } from "@/features/media/services/media";
import { INVITATION_AUDIO_BUCKET } from "@/features/media/schemas/audio-schema";
import {
  publicInvitationPayloadSchema,
  publicInvitationViewSchema,
} from "../schemas/public-invitation-schema";
import type { PublicInvitationLookupResult } from "../schemas/public-invitation-schema";

const invitationSlugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const guestTokenSchema = z.string().min(32).max(256);

export async function getPublicInvitation(
  slug: string,
  guestToken?: string,
): Promise<PublicInvitationLookupResult> {
  if (!invitationSlugSchema.safeParse(slug).success) {
    return { status: "not-found" };
  }

  if (
    guestToken !== undefined &&
    !guestTokenSchema.safeParse(guestToken).success
  ) {
    return { status: "not-found" };
  }

  const supabase = await createClient();
  const adminSupabase = await createAdminClient();

  const { data, error } = await supabase.rpc("get_public_invitation", {
    p_slug: slug,
    p_guest_token: guestToken ?? null,
  });

  if (error) {
    console.error("Public invitation lookup failed", error.code);
    return { status: "error" };
  }

  if (data === null) {
    return { status: "not-found" };
  }

  const parsed = publicInvitationPayloadSchema.safeParse(data);

  if (!parsed.success) {
    console.error(
      "Public invitation response validation failed:",
      parsed.error.flatten(),
    );

    return { status: "error" };
  }

  const invitation = parsed.data.invitation;

  // Generate signed URLs for invitation gallery images (mobile + optional desktop).
  const desktopPathsWithIndex = invitation.media
    .map((media, index) => ({
      index,
      path: media.desktop_file_path ?? null,
    }))
    .filter((entry): entry is { index: number; path: string } =>
      Boolean(entry.path),
    );

  const couplePhotoPaths = [
    invitation.couple?.groom_photo_path ?? null,
    invitation.couple?.bride_photo_path ?? null,
  ];
  const couplePhotoEntries = couplePhotoPaths
    .map((path, index) => ({ index, path }))
    .filter((entry): entry is { index: number; path: string } =>
      Boolean(entry.path),
    );

  const [signedUrls, signedDesktopUrls, signedCouplePhotoUrls] =
    await Promise.all([
      createInvitationMediaSignedUrls(
        adminSupabase,
        invitation.media.map((media) => media.file_path),
      ),
      createInvitationMediaSignedUrls(
        adminSupabase,
        desktopPathsWithIndex.map((entry) => entry.path),
      ),
      createInvitationMediaSignedUrls(
        adminSupabase,
        couplePhotoEntries.map((entry) => entry.path),
      ),
    ]);

  const couplePhotoUrlByIndex = new Map<number, string>();
  if (signedCouplePhotoUrls.success) {
    couplePhotoEntries.forEach((entry, signedIndex) => {
      const signed = signedCouplePhotoUrls.urls[signedIndex];
      if (signed) {
        couplePhotoUrlByIndex.set(entry.index, signed);
      }
    });
  }

  const mediaUrls = signedUrls.success ? signedUrls.urls : [];
  const desktopMediaUrls = signedDesktopUrls.success
    ? signedDesktopUrls.urls
    : [];
  if (!signedUrls.success) {
    console.error("Public invitation media signing failed for mobile images");
  }
  if (!signedDesktopUrls.success) {
    console.error("Public invitation media signing failed for desktop images");
  }

  const desktopUrlByIndex = new Map<number, string>();
  desktopPathsWithIndex.forEach((entry, signedIndex) => {
    const desktopUrl = desktopMediaUrls[signedIndex];
    if (desktopUrl) {
      desktopUrlByIndex.set(entry.index, desktopUrl);
    }
  });

  // Generate a signed URL for the private background music file.
  const audioPath = invitation.settings?.background_music_url;
  let backgroundMusicUrl: string | null = null;

  if (audioPath) {
    const { data: audioData, error: audioError } = await adminSupabase.storage
      .from(INVITATION_AUDIO_BUCKET)
      .createSignedUrl(audioPath, 60 * 60);

    if (audioError || !audioData?.signedUrl) {
      console.error("Public invitation audio signing failed");
      return { status: "error" };
    }

    backgroundMusicUrl = audioData.signedUrl;
  }

  // Validate the final public response after converting storage paths
  // into signed URLs.
  const publicView = publicInvitationViewSchema.safeParse({
    invitation: {
      ...invitation,
      couple: invitation.couple
        ? {
            groom_name: invitation.couple.groom_name,
            bride_name: invitation.couple.bride_name,
            groom_father_name: invitation.couple.groom_father_name,
            groom_mother_name: invitation.couple.groom_mother_name,
            bride_father_name: invitation.couple.bride_father_name,
            bride_mother_name: invitation.couple.bride_mother_name,
            groom_description: invitation.couple.groom_description,
            bride_description: invitation.couple.bride_description,
            groom_social_url: invitation.couple.groom_social_url,
            bride_social_url: invitation.couple.bride_social_url,
            groom_photo_url: couplePhotoUrlByIndex.get(0) ?? null,
            bride_photo_url: couplePhotoUrlByIndex.get(1) ?? null,
          }
        : null,
      settings: invitation.settings
        ? {
            ...invitation.settings,
            background_music_url: backgroundMusicUrl,
          }
        : null,
      media: invitation.media
        .map((media, index) => {
          const url = mediaUrls[index];
          if (!url) return null;
          return {
            url,
            desktopUrl: desktopUrlByIndex.get(index) ?? null,
            file_type: media.file_type,
            file_size: media.file_size,
            created_at: media.created_at,
          };
        })
        .filter(Boolean),
    },
    guest: parsed.data.guest,
  });

  if (!publicView.success) {
    console.error(
      "Public invitation view validation failed:",
      publicView.error.flatten(),
    );

    return { status: "error" };
  }

  return {
    status: "found",
    invitation: publicView.data.invitation,
    guest: publicView.data.guest,
  };
}
