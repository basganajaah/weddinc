export const EVENT_TYPES = ["ceremony", "reception", "other"] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export type InvitationEvent = {
  id: string;
  invitation_id: string;
  title: string;
  event_type: EventType;
  start_at: string;
  end_at: string | null;
  venue_name: string;
  address: string;
  maps_url: string | null;
};

export type EventFormField =
  | "title"
  | "event_type"
  | "start_at"
  | "end_at"
  | "venue_name"
  | "address"
  | "maps_url";

export type EventActionState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<EventFormField, string>>;
};

export type EventFormAction = (
  previousState: EventActionState,
  formData: FormData,
) => Promise<EventActionState>;

export type EventMutationValues = {
  title: string;
  event_type: EventType;
  start_at: string;
  end_at: string | null;
  venue_name: string;
  address: string;
  maps_url: string | null;
};
