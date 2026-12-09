export const WISH_MODERATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;

export type WishModerationStatus =
  (typeof WISH_MODERATION_STATUSES)[number];

export type InvitationWish = {
  id: string;
  sender_name: string;
  message: string;
  moderation_status: WishModerationStatus;
  created_at: string;
};

export type PublicWishActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<"senderName" | "message", string>>;
};

export type PublicWishFormAction = (
  previousState: PublicWishActionState,
  formData: FormData,
) => Promise<PublicWishActionState>;

export type WishModerationActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
};
