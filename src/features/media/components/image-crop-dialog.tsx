"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Monitor, RotateCcw, Smartphone, X, ZoomIn, ZoomOut } from "lucide-react";

type CropMode = "desktop" | "mobile";

type CropTransform = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

type Dimensions = {
  width: number;
  height: number;
};

const CROP_CONFIG: Record<
  CropMode,
  {
    label: string;
    aspectRatio: number;
    targetWidth: number;
    targetHeight: number;
    canonicalFrame: Dimensions;
  }
> = {
  desktop: {
    label: "Desktop (4:3)",
    aspectRatio: 4 / 3,
    targetWidth: 2000,
    targetHeight: 1500,
    canonicalFrame: { width: 340, height: 255 },
  },
  mobile: {
    label: "Mobile (4:5)",
    aspectRatio: 4 / 5,
    targetWidth: 1600,
    targetHeight: 2000,
    canonicalFrame: { width: 272, height: 340 },
  },
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

type ImageCropDialogProps = {
  file: File;
  queuePosition: number;
  queueTotal: number;
  isUploading: boolean;
  onCancel: () => void;
  onConfirm: (result: { mobileFile: File; desktopFile: File }) => void;
};

function clampOffset(
  offsetX: number,
  offsetY: number,
  imageSize: Dimensions,
  frameSize: Dimensions,
  baseScale: number,
  zoom: number,
) {
  const displayWidth = imageSize.width * baseScale * zoom;
  const displayHeight = imageSize.height * baseScale * zoom;
  const maxX = Math.max(0, (displayWidth - frameSize.width) / 2);
  const maxY = Math.max(0, (displayHeight - frameSize.height) / 2);

  return {
    offsetX: Math.min(maxX, Math.max(-maxX, offsetX)),
    offsetY: Math.min(maxY, Math.max(-maxY, offsetY)),
  };
}

function buildCroppedFileName(originalName: string, suffix = "") {
  const baseName = originalName.replace(/\.[^.]+$/, "").trim() || "photo";
  return `${baseName}${suffix}.jpg`;
}

export function ImageCropDialog({
  file,
  queuePosition,
  queueTotal,
  isUploading,
  onCancel,
  onConfirm,
}: ImageCropDialogProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [mode, setMode] = useState<CropMode>("desktop");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<Dimensions | null>(null);
  const [frameSize, setFrameSize] = useState<Dimensions>(
    CROP_CONFIG.desktop.canonicalFrame,
  );
  const [crops, setCrops] = useState<Record<CropMode, CropTransform>>({
    desktop: { zoom: 1, offsetX: 0, offsetY: 0 },
    mobile: { zoom: 1, offsetX: 0, offsetY: 0 },
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setImageUrl(objectUrl);
    setNaturalSize(null);
    setMode("desktop");
    setCrops({
      desktop: { zoom: 1, offsetX: 0, offsetY: 0 },
      mobile: { zoom: 1, offsetX: 0, offsetY: 0 },
    });
    setErrorMessage(null);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const updateFrameSize = () => {
      const rect = frame.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ width: rect.width, height: rect.height });
      }
    };

    updateFrameSize();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateFrameSize);
      return () => window.removeEventListener("resize", updateFrameSize);
    }

    const observer = new ResizeObserver(updateFrameSize);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [mode]);

  const activeConfig = CROP_CONFIG[mode];
  const activeCrop = crops[mode];

  const baseScale = naturalSize
    ? Math.max(
        frameSize.width / naturalSize.width,
        frameSize.height / naturalSize.height,
      )
    : 1;

  const updateZoom = useCallback(
    (nextZoom: number) => {
      const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      setCrops((current) => {
        const prev = current[mode];
        if (!naturalSize) {
          return { ...current, [mode]: { ...prev, zoom: clampedZoom } };
        }
        const clamped = clampOffset(
          prev.offsetX,
          prev.offsetY,
          naturalSize,
          frameSize,
          baseScale,
          clampedZoom,
        );
        return {
          ...current,
          [mode]: { zoom: clampedZoom, ...clamped },
        };
      });
    },
    [baseScale, frameSize, mode, naturalSize],
  );

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!naturalSize || isProcessing || isUploading) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: activeCrop.offsetX,
      originY: activeCrop.offsetY,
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
      activeCrop.zoom,
    );

    setCrops((current) => ({
      ...current,
      [mode]: {
        ...current[mode],
        ...clamped,
      },
    }));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null;
    }
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && !isProcessing && !isUploading) {
      event.preventDefault();
      onCancel();
    }
  }

  async function renderDerivative(
    img: HTMLImageElement,
    sourceSize: Dimensions,
    targetMode: CropMode,
  ): Promise<File> {
    const config = CROP_CONFIG[targetMode];
    const transform = crops[targetMode];
    const refFrame =
      targetMode === mode ? frameSize : config.canonicalFrame;
    const modeBaseScale = Math.max(
      refFrame.width / sourceSize.width,
      refFrame.height / sourceSize.height,
    );
    const scale = modeBaseScale * transform.zoom;
    const srcWidth = refFrame.width / scale;
    const srcHeight = refFrame.height / scale;
    const srcX = Math.max(
      0,
      Math.min(
        sourceSize.width - srcWidth,
        (sourceSize.width - srcWidth) / 2 - transform.offsetX / scale,
      ),
    );
    const srcY = Math.max(
      0,
      Math.min(
        sourceSize.height - srcHeight,
        (sourceSize.height - srcHeight) / 2 - transform.offsetY / scale,
      ),
    );

    // Avoid artificial upscaling if the source crop is smaller than target pixels.
    let outWidth = config.targetWidth;
    let outHeight = config.targetHeight;
    if (srcWidth < config.targetWidth || srcHeight < config.targetHeight) {
      outWidth = Math.max(1, Math.round(srcWidth));
      outHeight = Math.max(1, Math.round(outWidth / config.aspectRatio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = outWidth;
    canvas.height = outHeight;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas context unavailable");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      img,
      srcX,
      srcY,
      srcWidth,
      srcHeight,
      0,
      0,
      outWidth,
      outHeight,
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.9);
    });

    if (!blob) {
      throw new Error("Failed to encode cropped image");
    }

    return new File(
      [blob],
      buildCroppedFileName(
        file.name,
        targetMode === "desktop" ? "-desktop" : "",
      ),
      { type: "image/jpeg" },
    );
  }

  async function handleConfirmCrop() {
    const img = imageRef.current;
    if (!img || !naturalSize || isProcessing || isUploading) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const [desktopFile, mobileFile] = await Promise.all([
        renderDerivative(img, naturalSize, "desktop"),
        renderDerivative(img, naturalSize, "mobile"),
      ]);

      onConfirm({ mobileFile, desktopFile });
    } catch {
      setErrorMessage("Unable to process this image. Please try another photo.");
      setIsProcessing(false);
    }
  }

  const busy = isProcessing || isUploading;
  const displayWidth = naturalSize
    ? naturalSize.width * baseScale * activeCrop.zoom
    : 0;
  const displayHeight = naturalSize
    ? naturalSize.height * baseScale * activeCrop.zoom
    : 0;

  return (
    <div
      aria-labelledby="crop-dialog-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onKeyDown={handleDialogKeyDown}
      role="dialog"
    >
      <div className="w-full max-w-lg rounded-card border border-border bg-surface p-5 shadow-panel sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="text-base font-semibold text-foreground"
              id="crop-dialog-title"
            >
              Frame photo for Desktop &amp; Mobile
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {queueTotal > 1
                ? `Photo ${queuePosition} of ${queueTotal} · Adjust both views independently.`
                : `Adjust ${activeConfig.label} framing. Target: ${activeConfig.targetWidth} × ${activeConfig.targetHeight} px.`}
            </p>
          </div>
          <button
            aria-label="Cancel crop"
            className="inline-flex size-9 items-center justify-center rounded-control border border-border text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground disabled:opacity-50"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div
          aria-label="Crop aspect ratio mode"
          className="mt-4 grid grid-cols-2 gap-2 rounded-control bg-surface-muted p-1"
          role="tablist"
        >
          {(["desktop", "mobile"] as const).map((tabMode) => {
            const isSelected = mode === tabMode;
            const TabIcon = tabMode === "desktop" ? Monitor : Smartphone;
            return (
              <button
                aria-selected={isSelected}
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-control px-3 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                disabled={busy}
                key={tabMode}
                onClick={() => setMode(tabMode)}
                role="tab"
                type="button"
              >
                <TabIcon aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{CROP_CONFIG[tabMode].label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex min-h-[340px] items-center justify-center">
          <div
            ref={frameRef}
            className="relative w-full touch-none select-none overflow-hidden rounded-control border border-border-strong bg-surface-muted cursor-grab active:cursor-grabbing"
            onPointerCancel={handlePointerUp}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              aspectRatio: String(activeConfig.aspectRatio),
              maxWidth: `${activeConfig.canonicalFrame.width}px`,
            }}
          >
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imageRef}
                alt={`${activeConfig.label} crop preview`}
                className="pointer-events-none max-w-none select-none"
                draggable={false}
                onLoad={(event) => {
                  const img = event.currentTarget;
                  setNaturalSize({
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                  });
                }}
                src={imageUrl}
                style={
                  naturalSize
                    ? {
                        width: `${displayWidth}px`,
                        height: `${displayHeight}px`,
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        transform: `translate(calc(-50% + ${activeCrop.offsetX}px), calc(-50% + ${activeCrop.offsetY}px))`,
                      }
                    : { opacity: 0 }
                }
              />
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
            >
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-white/20" />
              <div className="border-r border-white/20" />
              <div />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            aria-label="Zoom out"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-control border border-border text-foreground transition-colors hover:bg-interactive-hover disabled:opacity-50"
            disabled={busy || activeCrop.zoom <= MIN_ZOOM}
            onClick={() => updateZoom(activeCrop.zoom - 0.15)}
            type="button"
          >
            <ZoomOut aria-hidden="true" className="h-4 w-4" />
          </button>

          <label className="sr-only" htmlFor="crop-zoom-slider">
            Zoom
          </label>
          <input
            className="h-2 w-full cursor-pointer accent-primary"
            disabled={busy || !naturalSize}
            id="crop-zoom-slider"
            max={MAX_ZOOM}
            min={MIN_ZOOM}
            onChange={(event) => updateZoom(Number(event.currentTarget.value))}
            step={0.01}
            type="range"
            value={activeCrop.zoom}
          />

          <button
            aria-label="Zoom in"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-control border border-border text-foreground transition-colors hover:bg-interactive-hover disabled:opacity-50"
            disabled={busy || activeCrop.zoom >= MAX_ZOOM}
            onClick={() => updateZoom(activeCrop.zoom + 0.15)}
            type="button"
          >
            <ZoomIn aria-hidden="true" className="h-4 w-4" />
          </button>

          <button
            aria-label="Reset current crop"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-control border border-border text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground disabled:opacity-50"
            disabled={
              busy ||
              (activeCrop.zoom === 1 &&
                activeCrop.offsetX === 0 &&
                activeCrop.offsetY === 0)
            }
            onClick={() => {
              setCrops((current) => ({
                ...current,
                [mode]: { zoom: 1, offsetX: 0, offsetY: 0 },
              }));
            }}
            type="button"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {errorMessage && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-interactive-hover disabled:opacity-50"
            disabled={busy}
            onClick={onCancel}
            type="button"
          >
            {queueTotal > 1 ? "Skip photo" : "Cancel"}
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy || !naturalSize}
            onClick={handleConfirmCrop}
            type="button"
          >
            {isUploading
              ? "Uploading..."
              : isProcessing
                ? "Processing..."
                : "Confirm & upload"}
          </button>
        </div>
      </div>
    </div>
  );
}
