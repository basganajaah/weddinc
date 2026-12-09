"use client";

import { useActionState, useState } from "react";
import type {
  PublicWishActionState,
  PublicWishFormAction,
} from "../types";

const initialState: PublicWishActionState = {
  status: "idle",
  message: null,
};

type PublicWishFormProps = {
  action: PublicWishFormAction;
  guestName: string | null;
};

export function PublicWishForm({
  action,
  guestName,
}: PublicWishFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [senderName, setSenderName] = useState(guestName ?? "");
  const [message, setMessage] = useState("");
  const [editedFields, setEditedFields] = useState<
    Partial<Record<"senderName" | "message", boolean>>
  >({});
  const [hasEdited, setHasEdited] = useState(false);

  function updateSenderName(value: string) {
    setSenderName(value);
    setHasEdited(true);
    setEditedFields((current) => ({ ...current, senderName: true }));
  }

  function updateMessage(value: string) {
    setMessage(value);
    setHasEdited(true);
    setEditedFields((current) => ({ ...current, message: true }));
  }

  const senderNameError = editedFields.senderName
    ? undefined
    : state.fieldErrors?.senderName;
  const messageError = editedFields.message
    ? undefined
    : state.fieldErrors?.message;

  return (
    <form
      action={formAction}
      className="invitation-form-panel invitation-wish-form"
      onSubmit={() => {
        setHasEdited(false);
        setEditedFields({});
      }}
    >
      <h3 className="invitation-form-heading">Share a wish</h3>

      {state.message && !hasEdited && (
        <p
          aria-live="polite"
          className={`invitation-form-feedback ${
            state.status === "error" ? "is-error" : "is-success"
          }`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}

      <div className="invitation-form-field">
        <label htmlFor="wish-sender-name">Your name</label>
        <input
          aria-describedby={
            senderNameError ? "wish-sender-name-error" : undefined
          }
          aria-invalid={Boolean(senderNameError)}
          autoComplete="name"
          className="invitation-form-control"
          disabled={isPending}
          id="wish-sender-name"
          maxLength={100}
          name="senderName"
          onChange={(event) => updateSenderName(event.currentTarget.value)}
          required
          value={senderName}
        />
        {senderNameError && (
          <span className="invitation-form-error" id="wish-sender-name-error">
            {senderNameError}
          </span>
        )}
      </div>

      <div className="invitation-form-field">
        <label htmlFor="wish-message">Your wish</label>
        <textarea
          aria-describedby={messageError ? "wish-message-error" : undefined}
          aria-invalid={Boolean(messageError)}
          className="invitation-form-control"
          disabled={isPending}
          id="wish-message"
          maxLength={2000}
          name="message"
          onChange={(event) => updateMessage(event.currentTarget.value)}
          required
          rows={4}
          value={message}
        />
        <span className="invitation-form-hint">
          {message.length}/2,000 characters
        </span>
        {messageError && (
          <span className="invitation-form-error" id="wish-message-error">
            {messageError}
          </span>
        )}
      </div>

      <button
        className="invitation-form-submit"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Submitting wish..." : "Submit wish"}
      </button>
      <p className="invitation-form-hint">
        Wishes are reviewed before they appear on the invitation.
      </p>
    </form>
  );
}
