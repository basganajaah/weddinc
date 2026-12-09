"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { z } from "zod";
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog";
import {
  INVITATION_IMAGE_TYPES,
  MAX_INVITATION_IMAGE_SIZE,
  type InvitationMediaItem,
} from "../schemas/media-schema";
import { deleteInvitationMediaAction } from "../actions";
import { initialDeleteInvitationMediaState } from "../types";
import { ImageCropDialog } from "./image-crop-dialog";

type InvitationMediaManagerProps = {
  invitationId: string;
  media: InvitationMediaItem[];
};

const uploadResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
const acceptedImageTypes = new Set<string>(INVITATION_IMAGE_TYPES);

function formatFileSize(fileSize: string) {
  const bytes = Number(fileSize);

  if (!Number.isFinite(bytes) || bytes < 0) {
    return null;
  }

  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function InvitationMediaManager({
  invitationId,
  media,
}: InvitationMediaManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadInFlightRef = useRef(false);
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [queueTotal, setQueueTotal] = useState(0);
  const [uploadedCount, setUploadedCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{
    status: "success" | "error";
    message: string;
  } | null>(null);

  const activeFile = cropQueue[0] ?? null;

  function clearFileInput() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function finishQueue(nextUploaded: number, nextFailed: number) {
    setCropQueue([]);
    setQueueTotal(0);
    setUploadedCount(0);
    setFailedCount(0);
    clearFileInput();

    if (nextUploaded > 0) {
      router.refresh();
    }

    if (nextUploaded > 0 && nextFailed === 0) {
      setUploadMessage({
        status: "success",
        message:
          nextUploaded === 1
            ? "Image cropped and uploaded."
            : `${nextUploaded} images cropped and uploaded.`,
      });
    } else if (nextUploaded > 0 && nextFailed > 0) {
      setUploadMessage({
        status: "error",
        message: `${nextUploaded} image(s) uploaded, ${nextFailed} failed.`,
      });
    } else if (nextFailed > 0) {
      setUploadMessage({
        status: "error",
        message: "Unable to upload the selected image(s). Please try again.",
      });
    }
  }

  function handleFileSelection(files: FileList | null) {
    if (!files || files.length === 0) {
      return;
    }

    setUploadMessage(null);
    const validFiles: File[] = [];
    let invalidCount = 0;

    for (const file of Array.from(files)) {
      if (
        !acceptedImageTypes.has(file.type) ||
        file.size === 0 ||
        file.size > MAX_INVITATION_IMAGE_SIZE
      ) {
        invalidCount += 1;
      } else {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      clearFileInput();
      setUploadMessage({
        status: "error",
        message: "Choose JPEG, PNG, or WebP images up to 5 MB.",
      });
      return;
    }

    if (invalidCount > 0) {
      setUploadMessage({
        status: "error",
        message: `${invalidCount} unsupported or oversized file(s) were skipped.`,
      });
    }

    setCropQueue(validFiles);
    setQueueTotal(validFiles.length);
    setUploadedCount(0);
    setFailedCount(0);
  }

  function handleCancelCrop() {
    const remaining = cropQueue.slice(1);
    if (remaining.length === 0) {
      finishQueue(uploadedCount, failedCount);
    } else {
      setCropQueue(remaining);
    }
  }

  async function handleConfirmCrop({
    mobileFile,
    desktopFile,
  }: {
    mobileFile: File;
    desktopFile: File;
  }) {
    if (uploadInFlightRef.current) {
      return;
    }
    uploadInFlightRef.current = true;
    setIsUploading(true);
    let nextUploaded = uploadedCount;
    let nextFailed = failedCount;
    let lastServerError: string | null = null;

    try {
      const formData = new FormData();
      formData.set("file", mobileFile);
      formData.set("desktopFile", desktopFile);

      const response = await fetch(
        `/api/admin/invitations/${invitationId}/media`,
        {
          method: "POST",
          body: formData,
        },
      );

      let parsedResponse: ReturnType<typeof uploadResponseSchema.safeParse> | null =
        null;
      try {
        const responseData: unknown = await response.json();
        parsedResponse = uploadResponseSchema.safeParse(responseData);
      } catch {
        parsedResponse = null;
      }

      if (
        response.ok &&
        parsedResponse?.success === true &&
        parsedResponse.data.success === true
      ) {
        nextUploaded += 1;
        setUploadedCount(nextUploaded);
      } else {
        nextFailed += 1;
        setFailedCount(nextFailed);
        if (parsedResponse?.success && parsedResponse.data.message) {
          lastServerError = parsedResponse.data.message;
        }
      }
    } catch {
      nextFailed += 1;
      setFailedCount(nextFailed);
    } finally {
      uploadInFlightRef.current = false;
      setIsUploading(false);
    }

    const remaining = cropQueue.slice(1);
    if (remaining.length === 0) {
      finishQueue(nextUploaded, nextFailed);
      if (nextUploaded === 0 && nextFailed > 0 && lastServerError) {
        setUploadMessage({
          status: "error",
          message: lastServerError,
        });
      }
    } else {
      setCropQueue(remaining);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6">
        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-foreground"
            htmlFor="invitation-image"
          >
            Upload gallery photos
          </label>
          <input
            accept={INVITATION_IMAGE_TYPES.join(",")}
            className="admin-control file:mr-3 file:rounded-control file:border-0 file:bg-accent file:px-3 file:py-2 file:text-sm file:font-medium file:text-accent-foreground"
            disabled={isUploading || activeFile !== null}
            id="invitation-image"
            multiple
            onChange={(event) => handleFileSelection(event.currentTarget.files)}
            ref={fileInputRef}
            type="file"
          />
          <p className="text-sm text-muted-foreground">
            JPEG, PNG, or WebP up to 5 MB. Each photo is framed for Desktop
            (4:3) and Mobile (4:5) before upload.
          </p>
        </div>

        {uploadMessage && (
          <p
            aria-live="polite"
            className={`text-sm ${
              uploadMessage.status === "error"
                ? "text-destructive"
                : "text-muted-foreground"
            }`}
            role={uploadMessage.status === "error" ? "alert" : "status"}
          >
            {uploadMessage.message}
          </p>
        )}

        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isUploading || activeFile !== null}
          onClick={() => fileInputRef.current?.click()}
          type="button"
        >
          <Upload aria-hidden="true" className="h-4 w-4" />
          Select photos to crop &amp; upload
        </button>
      </div>

      {activeFile && (
        <ImageCropDialog
          file={activeFile}
          isUploading={isUploading}
          key={`${activeFile.name}-${activeFile.size}-${cropQueue.length}`}
          onCancel={handleCancelCrop}
          onConfirm={handleConfirmCrop}
          queuePosition={queueTotal - cropQueue.length + 1}
          queueTotal={queueTotal}
        />
      )}

      {media.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-8 text-center">
          <h2 className="font-semibold text-foreground">No photos yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload photos to use in this invitation&apos;s gallery.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item) => (
            <MediaCard invitationId={invitationId} item={item} key={item.id} />
          ))}
        </ul>
      )}
    </div>
  );
}

function MediaCard({
  invitationId,
  item,
}: {
  invitationId: string;
  item: InvitationMediaItem;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const deleteAction = deleteInvitationMediaAction.bind(
    null,
    invitationId,
    item.id,
  );
  const [state, formAction, isPending] = useActionState(
    deleteAction,
    initialDeleteInvitationMediaState,
  );

  useEffect(() => {
    if (state.status === "success") {
      queueMicrotask(() => setConfirmOpen(false));
      router.refresh();
    }
  }, [router, state.status]);

  const sizeLabel = formatFileSize(item.fileSize);

  return (
    <li className="overflow-hidden rounded-card border border-border bg-surface shadow-panel">
      <div className="relative aspect-4/5 bg-surface-muted">
        <Image
          alt="Wedding gallery photo"
          className="object-cover"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          src={item.url}
          unoptimized
        />
      </div>
      <div className="space-y-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {item.fileName}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {item.fileType}
            {sizeLabel ? ` · ${sizeLabel}` : ""}
          </p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          onClick={() => setConfirmOpen(true)}
          type="button"
        >
          <Trash2 aria-hidden="true" className="h-4 w-4" />
          {isPending ? "Removing..." : "Remove photo"}
        </button>

        <AdminConfirmDialog
          confirmAction={formAction}
          confirmLabel="Remove photo"
          description={`Remove "${item.fileName}" from this invitation? This action cannot be undone.`}
          errorMessage={state.status === "error" ? state.message : null}
          isPending={isPending}
          onCancel={() => setConfirmOpen(false)}
          open={confirmOpen}
          title="Remove photo?"
          variant="destructive"
        />
      </div>
    </li>
  );
}
