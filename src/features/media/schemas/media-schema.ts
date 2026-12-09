import { z } from "zod";

export const INVITATION_MEDIA_BUCKET = "invitation-media";
export const MAX_INVITATION_IMAGE_SIZE = 5 * 1024 * 1024;
export const INVITATION_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export type InvitationImageType = (typeof INVITATION_IMAGE_TYPES)[number];

export const invitationMediaIdSchema = z.string().uuid();

export const invitationMediaUploadSchema = z.object({
  invitationId: z.string().uuid(),
  fileName: z.string().trim().min(1).max(255),
  fileType: z.enum(INVITATION_IMAGE_TYPES),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_INVITATION_IMAGE_SIZE),
});

export const invitationMediaRecordSchema = z.object({
  id: z.string().uuid(),
  file_name: z.string().trim().min(1),
  file_path: z.string().trim().min(1),
  file_type: z.enum(INVITATION_IMAGE_TYPES),
  file_size: z
    .union([z.number().int().positive(), z.string().regex(/^\d+$/)])
    .transform(String),
  created_at: z.string(),
});

export type InvitationMediaItem = {
  id: string;
  fileName: string;
  fileType: InvitationImageType;
  fileSize: string;
  createdAt: string;
  url: string;
};
