"use client";

import { useActionState, useState } from "react";
import { Music, Save, Trash2, Upload } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import { GIFT_CARD_PRESET_OPTIONS } from "@/features/public-invitations/utils/gift-card-presets";
import type {
  GiftCardPreset,
  InvitationLanguage,
} from "../schemas/settings-schema";
import type {
  InvitationSettingsActionState,
  InvitationSettingsFormAction,
  InvitationSettingsMutationValues,
} from "../types";

const initialState: InvitationSettingsActionState = {
  status: "idle",
  message: null,
};

const settingOptions = [
  { name: "show_countdown", label: "Show countdown" },
  { name: "show_gallery", label: "Show gallery" },
  { name: "show_rsvp", label: "Show RSVP section" },
  { name: "show_wishes", label: "Show wishes section" },
  { name: "show_gift", label: "Show gift information" },
] as const;

type InvitationSettingsFormProps = {
  action: InvitationSettingsFormAction;
  initialValues: InvitationSettingsMutationValues;
  invitationId: string;
};

export function InvitationSettingsForm({
  action,
  initialValues,
  invitationId,
}: InvitationSettingsFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [settings, setSettings] = useState({
    show_countdown: initialValues.show_countdown,
    show_gallery: initialValues.show_gallery,
    show_rsvp: initialValues.show_rsvp,
    show_wishes: initialValues.show_wishes,
    show_gift: initialValues.show_gift,
  });

  const [backgroundMusicPath, setBackgroundMusicPath] = useState(
    initialValues.background_music_url ?? "",
  );

  const [backgroundMusicName, setBackgroundMusicName] = useState(
    initialValues.background_music_url
      ? `Current music (${initialValues.background_music_url.split(".").pop()?.toUpperCase() ?? "AUDIO"})`
      : "",
  );

  const [musicTitle, setMusicTitle] = useState(
    initialValues.background_music_url ? (initialValues.music_title ?? "") : "",
  );
  const [musicArtist, setMusicArtist] = useState(
    initialValues.background_music_url ? (initialValues.music_artist ?? "") : "",
  );
  const [musicLyricExcerpt, setMusicLyricExcerpt] = useState(
    initialValues.background_music_url
      ? (initialValues.music_lyric_excerpt ?? "")
      : "",
  );

  const [language, setLanguage] = useState<InvitationLanguage>(
    initialValues.language ?? "en",
  );
  const [giftCardPreset, setGiftCardPreset] = useState<GiftCardPreset>(
    initialValues.giftInformation.card_preset ?? "blue",
  );
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const hasAudio = backgroundMusicPath.length > 0;
  const musicFieldsDisabled = isPending || uploadingMusic || !hasAudio;
  const hasIncompleteExistingMusic =
    hasAudio && (!musicTitle.trim() || !musicArtist.trim());

  const [musicErrorDismissed, setMusicErrorDismissed] = useState(false);
  const [musicTitleErrorDismissed, setMusicTitleErrorDismissed] =
    useState(false);
  const [musicArtistErrorDismissed, setMusicArtistErrorDismissed] =
    useState(false);
  const [musicLyricErrorDismissed, setMusicLyricErrorDismissed] =
    useState(false);
  const [giftErrorsDismissed, setGiftErrorsDismissed] = useState(false);
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);

  const musicError = musicErrorDismissed
    ? undefined
    : state.fieldErrors?.background_music_url;

  const musicTitleError = musicTitleErrorDismissed
    ? undefined
    : state.fieldErrors?.music_title;

  const musicArtistError = musicArtistErrorDismissed
    ? undefined
    : state.fieldErrors?.music_artist;

  const musicLyricError = musicLyricErrorDismissed
    ? undefined
    : state.fieldErrors?.music_lyric_excerpt;

  const giftBankNameError = giftErrorsDismissed
    ? undefined
    : state.fieldErrors?.gift_bank_name;

  const giftAccountHolderError = giftErrorsDismissed
    ? undefined
    : state.fieldErrors?.gift_account_holder;

  const giftAccountNumberError = giftErrorsDismissed
    ? undefined
    : state.fieldErrors?.gift_account_number;

  const giftNoteError = giftErrorsDismissed
    ? undefined
    : state.fieldErrors?.gift_note;

  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  async function handleMusicUpload(file: File) {
    setUploadingMusic(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `/api/admin/invitations/${encodeURIComponent(invitationId)}/audio`,
        {
          method: "POST",
          body: formData,
        },
      );

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        filePath?: string;
        fileName?: string;
      };

      if (!response.ok || !result.success || !result.filePath) {
        throw new Error(result.message ?? "Unable to upload background music.");
      }

      setBackgroundMusicPath(result.filePath);
      setBackgroundMusicName(result.fileName ?? file.name);
      setMusicErrorDismissed(true);
      setServerErrorDismissed(true);
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred while uploading music.",
      );
    } finally {
      setUploadingMusic(false);
    }
  }

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      noValidate
      onSubmit={() => {
        setMusicErrorDismissed(false);
        setMusicTitleErrorDismissed(false);
        setMusicArtistErrorDismissed(false);
        setMusicLyricErrorDismissed(false);
        setGiftErrorsDismissed(false);
        setServerErrorDismissed(false);
      }}
    >
      {showServerError && (
        <p
          aria-live="assertive"
          className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {state.message}
        </p>
      )}

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">
          Invitation sections
        </legend>

        <div className="grid gap-3 sm:grid-cols-2">
          {settingOptions.map(({ name, label }) => (
            <label
              className="flex min-h-12 items-center gap-3 rounded-control border border-border bg-surface px-4 text-sm text-foreground"
              key={name}
            >
              <input
                checked={settings[name]}
                className="h-4 w-4 shrink-0 accent-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isPending}
                name={name}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;

                  setSettings((current) => ({
                    ...current,
                    [name]: checked,
                  }));

                  setServerErrorDismissed(true);
                }}
                type="checkbox"
                value="on"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-border pt-5">
        <legend className="text-sm font-medium text-foreground">
          Invitation language
        </legend>
        <p className="text-sm text-muted-foreground">
          Choose the guest-facing language used on this public invitation and
          preview. User-entered names, events, and wishes remain unchanged.
        </p>
        <input name="language" type="hidden" value={language} />
        <div
          aria-label="Invitation language"
          className="grid grid-cols-2 gap-2.5 sm:max-w-sm"
          role="radiogroup"
        >
          {(
            [
              { value: "en", label: "English" },
              { value: "id", label: "Bahasa Indonesia" },
            ] as const
          ).map((option) => {
            const selected = language === option.value;
            return (
              <button
                aria-checked={selected}
                className={`flex min-h-10 items-center justify-center rounded-control border px-3 py-2 text-sm font-medium transition-colors ${
                  selected
                    ? "border-primary bg-surface-muted text-foreground ring-1 ring-primary"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
                disabled={isPending}
                key={option.value}
                onClick={() => {
                  setLanguage(option.value);
                  setServerErrorDismissed(true);
                }}
                role="radio"
                type="button"
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <AdminFormField
        description="Upload an MP3, WAV, or OGG audio file. Maximum file size: 5 MB."
        error={musicError}
        id="background-music"
        label="Background music"
      >
        <input
          name="background_music_url"
          type="hidden"
          value={backgroundMusicPath}
        />

        <div className="space-y-3">
          <label
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
            htmlFor="background-music-file"
          >
            <Upload aria-hidden="true" className="h-4 w-4" />
            {uploadingMusic ? "Uploading..." : "Choose audio file"}
          </label>

          <input
            accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
            className="sr-only"
            disabled={isPending || uploadingMusic}
            id="background-music-file"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];

              if (file) {
                void handleMusicUpload(file);
              }

              event.currentTarget.value = "";
            }}
            type="file"
          />

          {backgroundMusicPath && (
            <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-surface-muted p-3">
              <div className="flex min-w-0 items-center gap-3">
                <Music
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-muted-foreground"
                />

                <span className="truncate text-sm text-foreground">
                  {backgroundMusicName}
                </span>
              </div>

              <button
                aria-label="Remove background music"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                disabled={isPending || uploadingMusic}
                onClick={() => {
                  setBackgroundMusicPath("");
                  setBackgroundMusicName("");
                  setMusicTitle("");
                  setMusicArtist("");
                  setMusicLyricExcerpt("");
                  setUploadError(null);
                  setMusicErrorDismissed(true);
                  setMusicTitleErrorDismissed(true);
                  setMusicArtistErrorDismissed(true);
                  setMusicLyricErrorDismissed(true);
                  setServerErrorDismissed(true);
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )}

          {uploadError && (
            <p
              aria-live="polite"
              className="text-sm text-destructive"
              role="alert"
            >
              {uploadError}
            </p>
          )}
        </div>
      </AdminFormField>

      <fieldset className="space-y-4 border-t border-border pt-5">
        <legend className="text-sm font-medium text-foreground">
          Music metadata
        </legend>

        <p className="text-sm text-muted-foreground">
          {hasAudio
            ? "Song title and artist are required for uploaded audio. The public Music section displays only when audio and required metadata are complete."
            : "Upload an audio file above to enable song title, artist, and lyric excerpt fields."}
        </p>

        {hasIncompleteExistingMusic && (
          <p
            className="rounded-control border border-primary/30 bg-surface-muted px-4 py-3 text-sm text-foreground"
            role="status"
          >
            This invitation has uploaded audio without complete metadata. Add
            the song title and artist before saving settings, or remove the
            audio file.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminFormField
            error={musicTitleError}
            id="music-title"
            label="Music title"
            required={hasAudio}
          >
            <input
              aria-describedby={
                musicTitleError ? "music-title-error" : undefined
              }
              aria-invalid={Boolean(musicTitleError)}
              className="admin-control"
              disabled={musicFieldsDisabled}
              id="music-title"
              maxLength={120}
              name="music_title"
              onChange={(event) => {
                setMusicTitle(event.currentTarget.value);
                setMusicTitleErrorDismissed(true);
                setServerErrorDismissed(true);
              }}
              placeholder="e.g., A Thousand Years"
              required={hasAudio}
              value={musicTitle}
            />
          </AdminFormField>

          <AdminFormField
            error={musicArtistError}
            id="music-artist"
            label="Artist"
            required={hasAudio}
          >
            <input
              aria-describedby={
                musicArtistError ? "music-artist-error" : undefined
              }
              aria-invalid={Boolean(musicArtistError)}
              className="admin-control"
              disabled={musicFieldsDisabled}
              id="music-artist"
              maxLength={120}
              name="music_artist"
              onChange={(event) => {
                setMusicArtist(event.currentTarget.value);
                setMusicArtistErrorDismissed(true);
                setServerErrorDismissed(true);
              }}
              placeholder="e.g., Christina Perri"
              required={hasAudio}
              value={musicArtist}
            />
          </AdminFormField>
        </div>

        <AdminFormField
          description={`Optional short lyric excerpt (${musicLyricExcerpt.length}/100 characters).`}
          error={musicLyricError}
          id="music-lyric-excerpt"
          label="Lyric excerpt"
        >
          <input
            aria-describedby={
              musicLyricError
                ? "music-lyric-excerpt-error"
                : "music-lyric-excerpt-description"
            }
            aria-invalid={Boolean(musicLyricError)}
            className="admin-control"
            disabled={musicFieldsDisabled}
            id="music-lyric-excerpt"
            maxLength={100}
            name="music_lyric_excerpt"
            onChange={(event) => {
              setMusicLyricExcerpt(event.currentTarget.value);
              setMusicLyricErrorDismissed(true);
              setServerErrorDismissed(true);
            }}
            placeholder="Optional short lyric line"
            value={musicLyricExcerpt}
          />
        </AdminFormField>
      </fieldset>

      <fieldset className="space-y-4 border-t border-border pt-5">
        <legend className="text-sm font-medium text-foreground">
          Gift information
        </legend>

        <p className="text-sm text-muted-foreground">
          Optional bank transfer details. These details appear publicly only
          when the gift information section is enabled.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminFormField
            description="For example, the bank or payment provider name."
            error={giftBankNameError}
            id="gift-bank-name"
            label="Bank name"
          >
            <input
              aria-describedby={
                giftBankNameError
                  ? "gift-bank-name-error"
                  : "gift-bank-name-description"
              }
              aria-invalid={Boolean(giftBankNameError)}
              className="admin-control"
              defaultValue={initialValues.giftInformation.bank_name}
              disabled={isPending}
              id="gift-bank-name"
              maxLength={100}
              name="gift_bank_name"
              onChange={() => {
                setGiftErrorsDismissed(true);
                setServerErrorDismissed(true);
              }}
            />
          </AdminFormField>

          <AdminFormField
            error={giftAccountHolderError}
            id="gift-account-holder"
            label="Account holder"
          >
            <input
              aria-describedby={
                giftAccountHolderError ? "gift-account-holder-error" : undefined
              }
              aria-invalid={Boolean(giftAccountHolderError)}
              autoComplete="name"
              className="admin-control"
              defaultValue={initialValues.giftInformation.account_holder}
              disabled={isPending}
              id="gift-account-holder"
              maxLength={120}
              name="gift_account_holder"
              onChange={() => {
                setGiftErrorsDismissed(true);
                setServerErrorDismissed(true);
              }}
            />
          </AdminFormField>

          <AdminFormField
            error={giftAccountNumberError}
            id="gift-account-number"
            label="Account number"
          >
            <input
              aria-describedby={
                giftAccountNumberError ? "gift-account-number-error" : undefined
              }
              aria-invalid={Boolean(giftAccountNumberError)}
              autoComplete="off"
              className="admin-control"
              defaultValue={initialValues.giftInformation.account_number}
              disabled={isPending}
              id="gift-account-number"
              inputMode="numeric"
              maxLength={64}
              name="gift_account_number"
              pattern="[0-9]*"
              onChange={() => {
                setGiftErrorsDismissed(true);
                setServerErrorDismissed(true);
              }}
            />
          </AdminFormField>

          <AdminFormField
            description="Optional note displayed with the transfer details."
            error={giftNoteError}
            id="gift-note"
            label="Gift note"
          >
            <textarea
              aria-describedby={
                giftNoteError ? "gift-note-error" : "gift-note-description"
              }
              aria-invalid={Boolean(giftNoteError)}
              className="admin-control admin-control--multiline"
              defaultValue={initialValues.giftInformation.note}
              disabled={isPending}
              id="gift-note"
              maxLength={500}
              name="gift_note"
              onChange={() => {
                setGiftErrorsDismissed(true);
                setServerErrorDismissed(true);
              }}
              rows={3}
            />
          </AdminFormField>

          <div className="space-y-2 pt-1">
            <p className="text-sm font-medium text-foreground">
              Gift card color preset
            </p>
            <p className="text-xs text-muted-foreground">
              Select the account card color preset displayed in the Wedding Gift
              section across all invitation themes.
            </p>
            <input
              name="gift_card_preset"
              type="hidden"
              value={giftCardPreset}
            />
            <div
              aria-label="Gift card color preset"
              className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              role="radiogroup"
            >
              {GIFT_CARD_PRESET_OPTIONS.map((option) => {
                const selected = giftCardPreset === option.value;
                return (
                  <button
                    aria-checked={selected}
                    className={`flex items-center gap-2 rounded-control border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      selected
                        ? "border-primary bg-surface-muted text-foreground ring-1 ring-primary"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                    disabled={isPending}
                    key={option.value}
                    onClick={() => {
                      setGiftCardPreset(option.value);
                      setServerErrorDismissed(true);
                    }}
                    role="radio"
                    type="button"
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-6 shrink-0 rounded-sm border border-black/15"
                      style={{ background: option.swatch }}
                    />
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </fieldset>

      <div className="flex justify-end border-t border-border pt-5">
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending || uploadingMusic}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {uploadingMusic
            ? "Uploading music..."
            : isPending
              ? "Saving..."
              : "Save invitation settings"}
        </button>
      </div>
    </form>
  );
}
