"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { InvitationLanguage } from "@/features/invitations/schemas/settings-schema";
import { getInvitationTranslations } from "@/features/public-invitations/i18n/invitation-translations";
import { MAX_WISH_MESSAGE_LENGTH } from "../schemas/wish-schema";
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
  language?: InvitationLanguage;
};

export function PublicWishForm({
  action,
  guestName,
  language = "en",
}: PublicWishFormProps) {
  const t = getInvitationTranslations(language);
  const [state, formAction, isPending] = useActionState(action, initialState);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [senderName, setSenderName] = useState(guestName ?? "");
  const [message, setMessage] = useState("");
  const [editedFields, setEditedFields] = useState<
    Partial<Record<"senderName" | "message", boolean>>
  >({});
  const [hasEdited, setHasEdited] = useState(false);

  // Controlled auto-grow: reset height before measuring so deletion shrinks cleanly,
  // capped by computed CSS max-height so the textarea never grows unboundedly.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }

    el.style.height = "auto";
    const parsedMax = Number.parseFloat(
      window.getComputedStyle(el).maxHeight,
    );
    const maxHeight =
      Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 160;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [message]);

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
      <h3 className="invitation-form-heading">{t.wishes.formHeading}</h3>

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
        <label htmlFor="wish-sender-name">{t.wishes.nameLabel}</label>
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
        <div className="invitation-form-label-row">
          <label htmlFor="wish-message">{t.wishes.messageLabel}</label>
          <span
            aria-live="polite"
            className="invitation-form-counter"
            id="wish-message-counter"
          >
            {message.length}/{MAX_WISH_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          ref={textareaRef}
          aria-describedby={
            messageError
              ? "wish-message-error wish-message-counter"
              : "wish-message-counter"
          }
          aria-invalid={Boolean(messageError)}
          className="invitation-form-control"
          disabled={isPending}
          id="wish-message"
          maxLength={MAX_WISH_MESSAGE_LENGTH}
          name="message"
          onChange={(event) => updateMessage(event.currentTarget.value)}
          required
          rows={2}
          value={message}
        />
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
        {isPending ? t.wishes.submitting : t.wishes.submit}
      </button>
      <p className="invitation-form-hint">{t.wishes.moderationHint}</p>
    </form>
  );
}
