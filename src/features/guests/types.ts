import type { RsvpStatus } from "@/features/rsvps/types";

export type GuestDistributionStatus = "pending" | "sent";

export type InvitationGuest = {
  id: string;
  name: string;
  category: string | null;
  phoneNumber: string | null;
  distributionStatus: GuestDistributionStatus;
  distributionStatusUpdatedAt: string | null;
  rsvpStatus: RsvpStatus | null;
  rsvpGuestCount: number | null;
};

export type InvitationGuestEditorRecord = Pick<
  InvitationGuest,
  "id" | "name" | "category" | "phoneNumber"
>;

export type GuestFormField = "name" | "category" | "phoneNumber";

export type GuestActionState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<GuestFormField, string>>;
};

export type GuestFormAction = (
  previousState: GuestActionState,
  formData: FormData,
) => Promise<GuestActionState>;

export type GuestMutationValues = {
  name: string;
  category: string | null;
  phoneNumber: string | null;
};

export type GuestDistributionActionResult =
  | { success: true }
  | { success: false; message: string };

export type WhatsAppInvitationDetailsResult =
  | {
      success: true;
      phoneNumber: string;
      guestName: string;
      invitationTitle: string;
      groomName: string | null;
      brideName: string | null;
      personalizedPath: string;
    }
  | { success: false; message: string };

export type GuestCsvExportResult =
  | {
      success: true;
      filename: string;
      guests: Array<{
        name: string;
        phoneNumber: string | null;
        category: string | null;
        distributionStatus: GuestDistributionStatus;
        personalizedPath: string;
      }>;
    }
  | { success: false; message: string };

export type PersonalizedGuestLinkResult =
  | { success: true; path: string }
  | { success: false; message: string };
