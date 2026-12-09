export type InvitationStatus = "draft" | "published" | "archived";

export type InvitationSummary = {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  created_at: string;
};

export type InvitationEditorRecord = Pick<
  InvitationSummary,
  "id" | "title" | "slug" | "status"
> & {
  theme_id: string | null;
};

export type InvitationActionState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors?: Partial<Record<"title" | "slug" | "theme_id", string>>;
};

export type InvitationFormAction = (
  previousState: InvitationActionState,
  formData: FormData,
) => Promise<InvitationActionState>;

export type InvitationSettings = {
  show_countdown: boolean;
  show_gallery: boolean;
  show_rsvp: boolean;
  show_wishes: boolean;
  show_gift: boolean;
  background_music_url: string | null;
  configuration: Record<string, unknown>;
  giftInformation: {
    bank_name: string;
    account_holder: string;
    account_number: string;
    note: string;
  };
};

export type InvitationSettingsMutationValues = Omit<
  InvitationSettings,
  "configuration"
>;

export type InvitationSettingsActionState = {
  status: "idle" | "error";
  message: string | null;
  fieldErrors?: Partial<
    Record<
      | "background_music_url"
      | "gift_bank_name"
      | "gift_account_holder"
      | "gift_account_number"
      | "gift_note",
      string
    >
  >;
};

export type InvitationSettingsFormAction = (
  previousState: InvitationSettingsActionState,
  formData: FormData,
) => Promise<InvitationSettingsActionState>;
