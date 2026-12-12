"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { Save, Trash2, Upload } from "lucide-react";
import { AdminFormField } from "@/components/admin/admin-form-field";
import {
  INVITATION_IMAGE_TYPES,
  MAX_INVITATION_IMAGE_SIZE,
} from "@/features/media/schemas/media-schema";
import type { CoupleRecord } from "../types";
import type {
  CoupleActionState,
  CoupleFormAction,
  CoupleFormField,
} from "../types";
import { CouplePhotoCropDialog } from "./couple-photo-crop-dialog";

const acceptedImageTypes = new Set<string>(INVITATION_IMAGE_TYPES);

const initialState: CoupleActionState = {
  status: "idle",
  message: null,
};

type CoupleFormProps = {
  action: CoupleFormAction;
  invitationId: string;
  initialValues: CoupleRecord | null;
  initialPhotoUrls?: {
    groom: string | null;
    bride: string | null;
  };
};

export function CoupleForm({
  action,
  invitationId,
  initialValues,
  initialPhotoUrls,
}: CoupleFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [values, setValues] = useState({
    groom_name: initialValues?.groom_name ?? "",
    bride_name: initialValues?.bride_name ?? "",
    groom_father_name: initialValues?.groom_father_name ?? "",
    groom_mother_name: initialValues?.groom_mother_name ?? "",
    bride_father_name: initialValues?.bride_father_name ?? "",
    bride_mother_name: initialValues?.bride_mother_name ?? "",
    groom_description: initialValues?.groom_description ?? "",
    bride_description: initialValues?.bride_description ?? "",
    groom_social_url: initialValues?.groom_social_url ?? "",
    bride_social_url: initialValues?.bride_social_url ?? "",
    groom_photo_path: initialValues?.groom_photo_path ?? "",
    bride_photo_path: initialValues?.bride_photo_path ?? "",
  });
  const [photoPreviews, setPhotoPreviews] = useState({
    groom: initialPhotoUrls?.groom ?? null,
    bride: initialPhotoUrls?.bride ?? null,
  });
  const [photoBusy, setPhotoBusy] = useState<{ groom: boolean; bride: boolean }>({
    groom: false,
    bride: false,
  });
  const [photoError, setPhotoError] = useState<{
    groom: string | null;
    bride: string | null;
  }>({
    groom: null,
    bride: null,
  });
  const [photoSaved, setPhotoSaved] = useState<{
    groom: boolean;
    bride: boolean;
  }>({
    groom: false,
    bride: false,
  });
  const [pendingCrop, setPendingCrop] = useState<{
    role: "groom" | "bride";
    file: File;
  } | null>(null);
  const uploadInFlightRef = useRef(false);
  const [dismissedFields, setDismissedFields] = useState<
    Partial<Record<CoupleFormField, boolean>>
  >({});
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);
  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  function updateField(field: CoupleFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setDismissedFields((current) => ({ ...current, [field]: true }));
    setServerErrorDismissed(true);
  }

  function fieldError(field: CoupleFormField) {
    return dismissedFields[field] ? undefined : state.fieldErrors?.[field];
  }

  function handlePhotoFileSelect(role: "groom" | "bride", file: File | null) {
    if (!file) {
      return;
    }

    setPhotoError((current) => ({ ...current, [role]: null }));
    setPhotoSaved((current) => ({ ...current, [role]: false }));

    if (!acceptedImageTypes.has(file.type)) {
      setPhotoError((current) => ({
        ...current,
        [role]: "Choose a JPEG, PNG, or WebP image file.",
      }));
      return;
    }

    if (file.size === 0 || file.size > MAX_INVITATION_IMAGE_SIZE) {
      setPhotoError((current) => ({
        ...current,
        [role]: "Profile photos must be 5 MB or smaller.",
      }));
      return;
    }

    setPendingCrop({ role, file });
  }

  async function handlePhotoUpload(role: "groom" | "bride", file: File) {
    if (uploadInFlightRef.current) {
      return;
    }

    uploadInFlightRef.current = true;
    setPhotoBusy((current) => ({ ...current, [role]: true }));
    setPhotoError((current) => ({ ...current, [role]: null }));
    setPhotoSaved((current) => ({ ...current, [role]: false }));

    try {
      const formData = new FormData();
      formData.append("role", role);
      formData.append("file", file);

      const response = await fetch(
        `/api/admin/invitations/${invitationId}/couple-photo`,
        {
          method: "POST",
          body: formData,
        },
      );
      const data = (await response.json()) as {
        success?: boolean;
        filePath?: string;
        previewUrl?: string | null;
        message?: string;
      };

      if (!response.ok || !data.success || !data.filePath) {
        setPhotoError((current) => ({
          ...current,
          [role]: data.message ?? "Unable to upload profile photo.",
        }));
        return;
      }

      const pathField =
        role === "groom" ? "groom_photo_path" : "bride_photo_path";
      setValues((current) => ({ ...current, [pathField]: data.filePath ?? "" }));
      setPhotoPreviews((current) => ({
        ...current,
        [role]: data.previewUrl ?? current[role],
      }));
      setPhotoSaved((current) => ({ ...current, [role]: true }));
      setPendingCrop(null);
    } catch {
      setPhotoError((current) => ({
        ...current,
        [role]: "Unable to upload profile photo. Please try again.",
      }));
    } finally {
      uploadInFlightRef.current = false;
      setPhotoBusy((current) => ({ ...current, [role]: false }));
    }
  }

  async function handlePhotoRemove(role: "groom" | "bride") {
    setPhotoBusy((current) => ({ ...current, [role]: true }));
    setPhotoError((current) => ({ ...current, [role]: null }));

    try {
      const response = await fetch(
        `/api/admin/invitations/${invitationId}/couple-photo?role=${role}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !data.success) {
        setPhotoError((current) => ({
          ...current,
          [role]: data.message ?? "Unable to remove profile photo.",
        }));
        return;
      }

      const pathField =
        role === "groom" ? "groom_photo_path" : "bride_photo_path";
      setValues((current) => ({ ...current, [pathField]: "" }));
      setPhotoPreviews((current) => ({ ...current, [role]: null }));
      setPhotoSaved((current) => ({ ...current, [role]: false }));
    } catch {
      setPhotoError((current) => ({
        ...current,
        [role]: "Unable to remove profile photo. Please try again.",
      }));
    } finally {
      setPhotoBusy((current) => ({ ...current, [role]: false }));
    }
  }

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      noValidate
      onSubmit={() => {
        setDismissedFields({});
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

      <div className="grid gap-5 md:grid-cols-2">
        <AdminFormField
          error={fieldError("groom_name")}
          id="groom-name"
          label="Groom name"
          required
        >
          <input
            aria-describedby={
              fieldError("groom_name") ? "groom-name-error" : undefined
            }
            aria-invalid={Boolean(fieldError("groom_name"))}
            autoComplete="name"
            className="admin-control"
            disabled={isPending}
            id="groom-name"
            name="groom_name"
            onChange={(event) =>
              updateField("groom_name", event.currentTarget.value)
            }
            required
            value={values.groom_name}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("bride_name")}
          id="bride-name"
          label="Bride name"
          required
        >
          <input
            aria-describedby={
              fieldError("bride_name") ? "bride-name-error" : undefined
            }
            aria-invalid={Boolean(fieldError("bride_name"))}
            autoComplete="name"
            className="admin-control"
            disabled={isPending}
            id="bride-name"
            name="bride_name"
            onChange={(event) =>
              updateField("bride_name", event.currentTarget.value)
            }
            required
            value={values.bride_name}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional."
          error={fieldError("groom_father_name")}
          id="groom-father-name"
          label="Groom's father name"
        >
          <input
            aria-describedby={
              fieldError("groom_father_name")
                ? "groom-father-name-error"
                : "groom-father-name-description"
            }
            aria-invalid={Boolean(fieldError("groom_father_name"))}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="groom-father-name"
            maxLength={120}
            name="groom_father_name"
            onChange={(event) =>
              updateField("groom_father_name", event.currentTarget.value)
            }
            value={values.groom_father_name}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional."
          error={fieldError("bride_father_name")}
          id="bride-father-name"
          label="Bride's father name"
        >
          <input
            aria-describedby={
              fieldError("bride_father_name")
                ? "bride-father-name-error"
                : "bride-father-name-description"
            }
            aria-invalid={Boolean(fieldError("bride_father_name"))}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="bride-father-name"
            maxLength={120}
            name="bride_father_name"
            onChange={(event) =>
              updateField("bride_father_name", event.currentTarget.value)
            }
            value={values.bride_father_name}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional."
          error={fieldError("groom_mother_name")}
          id="groom-mother-name"
          label="Groom's mother name"
        >
          <input
            aria-describedby={
              fieldError("groom_mother_name")
                ? "groom-mother-name-error"
                : "groom-mother-name-description"
            }
            aria-invalid={Boolean(fieldError("groom_mother_name"))}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="groom-mother-name"
            maxLength={120}
            name="groom_mother_name"
            onChange={(event) =>
              updateField("groom_mother_name", event.currentTarget.value)
            }
            value={values.groom_mother_name}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional."
          error={fieldError("bride_mother_name")}
          id="bride-mother-name"
          label="Bride's mother name"
        >
          <input
            aria-describedby={
              fieldError("bride_mother_name")
                ? "bride-mother-name-error"
                : "bride-mother-name-description"
            }
            aria-invalid={Boolean(fieldError("bride_mother_name"))}
            autoComplete="off"
            className="admin-control"
            disabled={isPending}
            id="bride-mother-name"
            maxLength={120}
            name="bride_mother_name"
            onChange={(event) =>
              updateField("bride_mother_name", event.currentTarget.value)
            }
            value={values.bride_mother_name}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("groom_description")}
          id="groom-description"
          label="Groom description"
        >
          <textarea
            aria-describedby={
              fieldError("groom_description")
                ? "groom-description-error"
                : undefined
            }
            aria-invalid={Boolean(fieldError("groom_description"))}
            className="admin-control admin-control--multiline"
            disabled={isPending}
            id="groom-description"
            name="groom_description"
            onChange={(event) =>
              updateField("groom_description", event.currentTarget.value)
            }
            value={values.groom_description}
          />
        </AdminFormField>
        <AdminFormField
          error={fieldError("bride_description")}
          id="bride-description"
          label="Bride description"
        >
          <textarea
            aria-describedby={
              fieldError("bride_description")
                ? "bride-description-error"
                : undefined
            }
            aria-invalid={Boolean(fieldError("bride_description"))}
            className="admin-control admin-control--multiline"
            disabled={isPending}
            id="bride-description"
            name="bride_description"
            onChange={(event) =>
              updateField("bride_description", event.currentTarget.value)
            }
            value={values.bride_description}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional profile or social link using HTTP or HTTPS."
          error={fieldError("groom_social_url")}
          id="groom-social-url"
          label="Groom social URL"
        >
          <input
            aria-describedby={
              fieldError("groom_social_url")
                ? "groom-social-url-error"
                : "groom-social-url-description"
            }
            aria-invalid={Boolean(fieldError("groom_social_url"))}
            autoComplete="url"
            className="admin-control"
            disabled={isPending}
            id="groom-social-url"
            name="groom_social_url"
            onChange={(event) =>
              updateField("groom_social_url", event.currentTarget.value)
            }
            type="url"
            value={values.groom_social_url}
          />
        </AdminFormField>
        <AdminFormField
          description="Optional profile or social link using HTTP or HTTPS."
          error={fieldError("bride_social_url")}
          id="bride-social-url"
          label="Bride social URL"
        >
          <input
            aria-describedby={
              fieldError("bride_social_url")
                ? "bride-social-url-error"
                : "bride-social-url-description"
            }
            aria-invalid={Boolean(fieldError("bride_social_url"))}
            autoComplete="url"
            className="admin-control"
            disabled={isPending}
            id="bride-social-url"
            name="bride_social_url"
            onChange={(event) =>
              updateField("bride_social_url", event.currentTarget.value)
            }
            type="url"
            value={values.bride_social_url}
          />
        </AdminFormField>
      </div>

      <input name="groom_photo_path" type="hidden" value={values.groom_photo_path} />
      <input name="bride_photo_path" type="hidden" value={values.bride_photo_path} />

      <div className="space-y-3 border-t border-border pt-5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Couple profile photos
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Optional individual portrait photos, separate from gallery photos.
            JPEG, PNG, or WebP up to 5 MB.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {(["groom", "bride"] as const).map((role) => {
            const label =
              role === "groom" ? "Groom profile photo" : "Bride profile photo";
            const previewUrl = photoPreviews[role];
            const hasPath = Boolean(
              role === "groom"
                ? values.groom_photo_path
                : values.bride_photo_path,
            );
            const busy = photoBusy[role];
            const errorText = photoError[role];

            return (
              <div
                className="flex flex-col gap-3 rounded-control border border-border bg-surface-muted/40 p-4"
                key={role}
              >
                <div className="flex items-center gap-3">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-xs font-medium text-muted-foreground">
                    {previewUrl ? (
                      <Image
                        alt={label}
                        className="object-cover"
                        fill
                        sizes="56px"
                        src={previewUrl}
                        unoptimized
                      />
                    ) : (
                      <span>{role === "groom" ? "G" : "B"}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      {photoSaved[role]
                        ? "Cropped photo saved"
                        : hasPath
                          ? "Uploaded"
                          : "Optional — monogram fallback used"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted">
                    <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>
                      {busy
                        ? "Uploading..."
                        : hasPath
                          ? "Replace photo"
                          : "Upload photo"}
                    </span>
                    <input
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={busy || isPending}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0] ?? null;
                        event.currentTarget.value = "";
                        handlePhotoFileSelect(role, file);
                      }}
                      type="file"
                    />
                  </label>

                  {hasPath && (
                    <button
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-3 text-xs font-medium text-destructive transition-colors hover:bg-surface-muted disabled:opacity-60"
                      disabled={busy || isPending}
                      onClick={() => void handlePhotoRemove(role)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {errorText && (
                  <p className="text-xs text-destructive" role="alert">
                    {errorText}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-5">
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {isPending ? "Saving..." : "Save couple details"}
        </button>
      </div>

      {pendingCrop && (
        <CouplePhotoCropDialog
          file={pendingCrop.file}
          isUploading={photoBusy[pendingCrop.role]}
          onCancel={() => {
            setPhotoError((current) => ({
              ...current,
              [pendingCrop.role]: null,
            }));
            setPendingCrop(null);
          }}
          onConfirm={(croppedFile) =>
            handlePhotoUpload(pendingCrop.role, croppedFile)
          }
          role={pendingCrop.role}
          uploadError={photoError[pendingCrop.role]}
        />
      )}
    </form>
  );
}
