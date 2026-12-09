export type DeleteInvitationMediaState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

export const initialDeleteInvitationMediaState: DeleteInvitationMediaState = {
  status: "idle",
  message: null,
};
