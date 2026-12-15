"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { MAX_INVITATION_IMAGE_SIZE } from "@/features/media/schemas/media-schema";

type Dimensions = {
  width: number;
  height: number;
};

type CropTransform = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

const TARGET_SIZE = 800;
const CANONICAL_FRAME = 280;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

// Reference-counted background scroll lock so overlapping dialogs never unlock
// prematurely and original scroll position / inline styles are restored cleanly.
let activeScrollLockCount = 0;
let savedScrollStyles: {
  bodyOverflow: string;
  bodyPaddingRight: string;
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
} | null = null;

function acquireBackgroundScrollLock() {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  if (activeScrollLockCount === 0) {
    const html = document.documentElement;
    const body = document.body;
    savedScrollStyles = {
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
      htmlOverflow: html.style.overflow,
      htmlOverscrollBehavior: html.style.overscrollBehavior,
    };

    const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
    if (scrollbarWidth > 0) {
      const currentPadding =
        Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    }

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
  }

  activeScrollLockCount += 1;
  let released = false;

  return () => {
    if (released) {
      return;
    }
    released = true;
    activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);

    if (activeScrollLockCount === 0 && savedScrollStyles) {
      const html = document.documentElement;
      const body = document.body;
      body.style.overflow = savedScrollStyles.bodyOverflow;
      body.style.paddingRight = savedScrollStyles.bodyPaddingRight;
      html.style.overflow = savedScrollStyles.htmlOverflow;
      html.style.overscrollBehavior = savedScrollStyles.htmlOverscrollBehavior;
      savedScrollStyles = null;
    }
  };
}

export type CouplePhotoCropDialogProps = {
  role: "groom" | "bride";
  file: File;
  isUploading: boolean;
  uploadError: string | null;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
};

function clampOffset(
  offsetX: number,
  offsetY: number,
  imageSize: Dimensions,
  frameSize: number,
  baseScale: number,
  zoom: number,
) {
  const displayWidth = imageSize.width * baseScale * zoom;
  const displayHeight = imageSize.height * baseScale * zoom;
  const maxX = Math.max(0, (displayWidth - frameSize) / 2);
  const maxY = Math.max(0, (displayHeight - frameSize) / 2);

  return {
    offsetX: Math.min(maxX, Math.max(-maxX, offsetX)),
    offsetY: Math.min(maxY, Math.max(-maxY, offsetY)),
  };
}

function buildCroppedFileName(originalName: string, role: "groom" | "bride") {
  const baseName = originalName.replace(/\.[^.]+$/, "").trim() || role;
  return `${baseName}-${role}-crop.jpg`;
}

export function CouplePhotoCropDialog({
  role,
  file,
  isUploading,
  uploadError,
  onCancel,
  onConfirm,
}: CouplePhotoCropDialogProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<Dimensions | null>(null);
  const [frameSize, setFrameSize] = useState<number>(CANONICAL_FRAME);
  const [crop, setCrop] = useState<CropTransform>({
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Lock background page scroll while this modal is mounted
  useEffect(() => {
    return acquireBackgroundScrollLock();
  }, []);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const frame = window.requestAnimationFrame(() => {
      setImageUrl(objectUrl);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const syncFrame = () => {
      const rect = frame.getBoundingClientRect();
      if (rect.width > 0) {
        setFrameSize(rect.width);
      }
    };

    syncFrame();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", syncFrame);
      return () => window.removeEventListener("resize", syncFrame);
    }

    const observer = new ResizeObserver(syncFrame);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const baseScale = naturalSize
    ? Math.max(frameSize / naturalSize.width, frameSize / naturalSize.height)
    : 1;

  const updateZoom = useCallback(
    (nextZoom: number) => {
      const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      setCrop((prev) => {
        if (!naturalSize) {
          return { ...prev, zoom: clampedZoom };
        }
        const clamped = clampOffset(
          prev.offsetX,
          prev.offsetY,
          naturalSize,
          frameSize,
          baseScale,
          clampedZoom,
        );
        return { zoom: clampedZoom, ...clamped };
      });
    },
    [baseScale, frameSize, naturalSize],
  );

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!naturalSize || isProcessing || isUploading) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: crop.offsetX,
      originY: crop.offsetY,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !naturalSize) return;

    const clamped = clampOffset(
      drag.originX + (event.clientX - drag.startX),
      drag.originY + (event.clientY - drag.startY),
      naturalSize,
      frameSize,
      baseScale,
      crop.zoom,
    );
    setCrop((prev) => ({ ...prev, ...clamped }));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null;
    }
  }

  // Use a native non-passive wheel listener so preventDefault() reliably stops
  // background scrolling while zooming the crop area with the mouse wheel.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const handleNativeWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (!naturalSize || isProcessing || isUploading) {
        return;
      }

      const delta = event.deltaY < 0 ? 0.1 : -0.1;
      setCrop((prev) => {
        const nextZoom = Math.min(
          MAX_ZOOM,
          Math.max(MIN_ZOOM, Number((prev.zoom + delta).toFixed(2))),
        );
        const clamped = clampOffset(
          prev.offsetX,
          prev.offsetY,
          naturalSize,
          frameSize,
          baseScale,
          nextZoom,
        );
        return { zoom: nextZoom, ...clamped };
      });
    };

    frame.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => frame.removeEventListener("wheel", handleNativeWheel);
  }, [baseScale, frameSize, isProcessing, isUploading, naturalSize]);

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && !isProcessing && !isUploading) {
      event.preventDefault();
      onCancel();
    }
  }

  function handleReset() {
    setCrop({ zoom: 1, offsetX: 0, offsetY: 0 });
    setLocalError(null);
  }

  async function handleConfirm() {
    const img = imageRef.current;
    if (!img || !naturalSize || isProcessing || isUploading) {
      return;
    }

    setIsProcessing(true);
    setLocalError(null);

    try {
      const scale = baseScale * crop.zoom;
      const srcSide = frameSize / scale;
      const centerX = naturalSize.width / 2 - crop.offsetX / scale;
      const centerY = naturalSize.height / 2 - crop.offsetY / scale;
      const srcX = Math.max(
        0,
        Math.min(naturalSize.width - srcSide, centerX - srcSide / 2),
      );
      const srcY = Math.max(
        0,
        Math.min(naturalSize.height - srcSide, centerY - srcSide / 2),
      );

      const canvas = document.createElement("canvas");
      canvas.width = TARGET_SIZE;
      canvas.height = TARGET_SIZE;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas context unavailable.");
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        srcX,
        srcY,
        srcSide,
        srcSide,
        0,
        0,
        TARGET_SIZE,
        TARGET_SIZE,
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      );

      if (!blob || blob.size === 0) {
        throw new Error("Unable to generate cropped image.");
      }
      if (blob.size > MAX_INVITATION_IMAGE_SIZE) {
        throw new Error("Cropped photo exceeds the 5 MB size limit.");
      }

      const croppedFile = new File(
        [blob],
        buildCroppedFileName(file.name, role),
        {
          type: "image/jpeg",
        },
      );

      await onConfirm(croppedFile);
    } catch (error) {
      setLocalError(
        error instanceof Error
          ? error.message
          : "Unable to crop this photo. Please try another image.",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  const busy = isProcessing || isUploading;
  const roleLabel = role === "groom" ? "Groom" : "Bride";
  const displayWidth = naturalSize
    ? naturalSize.width * baseScale * crop.zoom
    : 0;
  const displayHeight = naturalSize
    ? naturalSize.height * baseScale * crop.zoom
    : 0;

  // Synchronized live preview scale (80px circular avatar preview)
  const previewRatio = frameSize > 0 ? 80 / frameSize : 80 / CANONICAL_FRAME;
  const errorToShow = localError ?? uploadError;

  return (
    <div
      aria-labelledby="couple-photo-crop-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/60 p-4 backdrop-blur-xs"
      onKeyDown={handleDialogKeyDown}
      role="dialog"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-card border border-border bg-surface shadow-panel">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2
              className="text-base font-semibold text-foreground"
              id="couple-photo-crop-title"
            >
              Crop {roleLabel} profile photo
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Drag to reposition and zoom. Output is cropped to 1:1 square (800
              &times; 800 px).
            </p>
          </div>
          <button
            aria-label="Close crop editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-50"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-center">
            {/* Interactive 1:1 crop stage */}
            <div
              ref={frameRef}
              aria-label="Profile photo crop area. Drag to reposition or use zoom controls."
              className="relative aspect-square w-full max-w-70 shrink-0 cursor-grab overflow-hidden rounded-control border-2 border-primary/70 bg-surface-muted select-none touch-none active:cursor-grabbing"
              onPointerCancel={handlePointerUp}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  ref={imageRef}
                  alt={`${roleLabel} source preview`}
                  className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
                  draggable={false}
                  onError={() =>
                    setLocalError("Unable to load this image file.")
                  }
                  onLoad={(event) => {
                    const el = event.currentTarget;
                    if (el.naturalWidth > 0 && el.naturalHeight > 0) {
                      setNaturalSize({
                        width: el.naturalWidth,
                        height: el.naturalHeight,
                      });
                    }
                  }}
                  src={imageUrl}
                  style={
                    naturalSize
                      ? {
                          width: `${displayWidth}px`,
                          height: `${displayHeight}px`,
                          transform: `translate(calc(-50% + ${crop.offsetX}px), calc(-50% + ${crop.offsetY}px))`,
                        }
                      : { opacity: 0 }
                  }
                />
              )}

              {/* Subtle circular avatar guide inside the 1:1 square crop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-white/75 shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]"
              />
            </div>

            {/* Live profile preview */}
            <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-center">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted shadow-xs">
                {imageUrl && naturalSize && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={`${roleLabel} cropped preview`}
                    className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
                    draggable={false}
                    src={imageUrl}
                    style={{
                      width: `${displayWidth * previewRatio}px`,
                      height: `${displayHeight * previewRatio}px`,
                      transform: `translate(calc(-50% + ${crop.offsetX * previewRatio}px), calc(-50% + ${crop.offsetY * previewRatio}px))`,
                    }}
                  />
                )}
              </div>
              <div className="text-left sm:text-center">
                <p className="text-xs font-medium text-foreground">
                  Live preview
                </p>
                <p className="text-[11px] text-muted-foreground">
                  1:1 profile crop
                </p>
              </div>
            </div>
          </div>

          {/* Zoom & reset controls */}
          <div className="flex items-center gap-2 rounded-control border border-border bg-surface-muted/40 px-3 py-2">
            <button
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50"
              disabled={busy || crop.zoom <= MIN_ZOOM}
              onClick={() => updateZoom(Number((crop.zoom - 0.15).toFixed(2)))}
              type="button"
            >
              <ZoomOut aria-hidden="true" className="h-3.5 w-3.5" />
            </button>

            <input
              aria-label="Zoom level"
              className="w-full accent-primary"
              disabled={busy || !naturalSize}
              max={MAX_ZOOM}
              min={MIN_ZOOM}
              onChange={(event) =>
                updateZoom(Number(event.currentTarget.value))
              }
              step={0.05}
              type="range"
              value={crop.zoom}
            />

            <button
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50"
              disabled={busy || crop.zoom >= MAX_ZOOM}
              onClick={() => updateZoom(Number((crop.zoom + 0.15).toFixed(2)))}
              type="button"
            >
              <ZoomIn aria-hidden="true" className="h-3.5 w-3.5" />
            </button>

            <button
              aria-label="Reset crop"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-control border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50"
              disabled={busy}
              onClick={handleReset}
              type="button"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {errorToShow && (
            <p
              className="rounded-control border border-destructive/30 bg-surface-muted px-3 py-2 text-xs text-destructive"
              role="alert"
            >
              {errorToShow}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
          <button
            className="inline-flex min-h-9 items-center justify-center rounded-control border border-border bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex min-h-9 items-center justify-center rounded-control bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy || !naturalSize}
            onClick={() => void handleConfirm()}
            type="button"
          >
            {isUploading
              ? "Uploading..."
              : isProcessing
                ? "Cropping..."
                : "Confirm crop"}
          </button>
        </div>
      </div>
    </div>
  );
}
