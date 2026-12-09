export const RSVP_STATUSES = [
  "attending",
  "not_attending",
  "uncertain",
] as const;

export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export type InvitationRsvp = {
  id: string;
  guest_name: string;
  attendance_status: RsvpStatus;
  guest_count: number;
  message: string | null;
  submitted_at: string;
};

export type PublicRsvpActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<"attendanceStatus" | "guestCount", string>>;
};

export type PublicRsvpFormAction = (
  previousState: PublicRsvpActionState,
  formData: FormData,
) => Promise<PublicRsvpActionState>;
