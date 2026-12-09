import { z } from "zod";

export const INVITATION_AUDIO_BUCKET = "invitation-audio";
export const MAX_INVITATION_AUDIO_SIZE = 5 * 1024 * 1024;

export const INVITATION_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
] as const;

export type InvitationAudioType = (typeof INVITATION_AUDIO_TYPES)[number];

export const invitationAudioUploadSchema = z.object({
  invitationId: z.string().uuid(),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(INVITATION_AUDIO_TYPES),
  fileSize: z.number().int().positive().max(MAX_INVITATION_AUDIO_SIZE),
});
