"use client";

import { Check } from "lucide-react";
import { resolveEngine } from "../engines/resolve-engine";
import type { ThemeEngine, ThemeRecord, ThemeTier } from "../types";

const TIER_LABELS: Record<ThemeTier, string> = {
  free: "Free",
  custom: "Custom",
};

const ENGINE_LABELS: Record<ThemeEngine, string> = {
  landing: "Landing",
  scene: "Scene",
};

type ThemeSelectionProps = {
  themes: ThemeRecord[];
  selectedThemeId: string;
  themeLoadError: boolean;
  error?: string;
  disabled: boolean;
  onChange: (themeId: string) => void;
};

export function ThemeSelection({
  themes,
  selectedThemeId,
  themeLoadError,
  error,
  disabled,
  onChange,
}: ThemeSelectionProps) {
  const descriptionId = "theme-selection-description";
  const errorId = "theme_id-error";

  return (
    <fieldset
      aria-describedby={
        error ? errorId : themeLoadError ? "theme-load-error" : descriptionId
      }
      className="min-w-0 space-y-3"
    >
      <legend className="text-sm font-medium text-foreground">
        Invitation theme
        <span className="ml-1 font-normal text-muted-foreground">
          (optional)
        </span>
      </legend>

      <p className="text-sm text-muted-foreground" id={descriptionId}>
        Choose a visual style. The samples show palette and typography only, not
        a finished invitation design.
      </p>

      {themeLoadError ? (
        <>
          <p
            className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
            id="theme-load-error"
            role="alert"
          >
            Theme options could not be loaded. Your current selection will be
            preserved.
          </p>
          <input name="theme_id" type="hidden" value={selectedThemeId} />
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label
              className="relative block min-w-0 cursor-pointer"
              htmlFor="theme-none"
            >
              <input
                aria-describedby={error ? errorId : descriptionId}
                checked={selectedThemeId === ""}
                className="peer sr-only"
                disabled={disabled}
                id="theme-none"
                name="theme_id"
                onChange={() => onChange("")}
                type="radio"
                value=""
              />
              <div
                className={`h-full rounded-card border border-border bg-surface p-4 transition-colors peer-checked:border-primary peer-checked:bg-accent/40 peer-focus-visible:outline-2 peer-focus-visible:outline-focus ${
                  disabled
                    ? "cursor-not-allowed opacity-60"
                    : "hover:bg-interactive-hover"
                }`}
              >
                <ThemePreview configuration={null} />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">No theme</span>
                  {selectedThemeId === "" && (
                    <Check
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-primary"
                    />
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Leave this invitation unthemed for now.
                </p>
              </div>
            </label>

            {themes.map((theme) => {
              const isSelected = selectedThemeId === theme.id;
              const inputId = `theme-${theme.id}`;
              const resolvedEngine = resolveEngine(theme.slug);

              return (
                <label
                  className="relative block min-w-0 cursor-pointer"
                  htmlFor={inputId}
                  key={theme.id}
                >
                  <input
                    aria-describedby={error ? errorId : descriptionId}
                    checked={isSelected}
                    className="peer sr-only"
                    disabled={disabled}
                    id={inputId}
                    name="theme_id"
                    onChange={() => onChange(theme.id)}
                    type="radio"
                    value={theme.id}
                  />
                  <div
                    className={`h-full rounded-card border border-border bg-surface p-4 transition-colors peer-checked:border-primary peer-checked:bg-accent/40 peer-focus-visible:outline-2 peer-focus-visible:outline-focus ${
                      disabled
                        ? "cursor-not-allowed opacity-60"
                        : "hover:bg-interactive-hover"
                    }`}
                  >
                    <ThemePreview configuration={theme.configuration} />
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {theme.name}
                      </span>
                      {isSelected && (
                        <Check
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-primary"
                        />
                      )}
                    </div>
                    <div
                      aria-label="Theme classification"
                      className="mt-2 flex flex-wrap items-center gap-1.5"
                    >
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                          resolvedEngine.tier === "custom"
                            ? "border-primary/30 bg-accent text-accent-foreground"
                            : "border-border bg-surface-muted text-muted-foreground"
                        }`}
                      >
                        {TIER_LABELS[resolvedEngine.tier]}
                      </span>
                      <span className="rounded-full border border-border bg-surface-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {ENGINE_LABELS[resolvedEngine.engine]}
                      </span>
                      {resolvedEngine.isFallback && (
                        <span className="rounded-full border border-destructive/30 bg-surface-muted px-2 py-0.5 text-xs font-medium text-destructive">
                          Unregistered
                        </span>
                      )}
                    </div>
                    <p className="mt-2 min-h-10 text-sm text-muted-foreground">
                      {theme.description ?? "No description is available."}
                    </p>
                    {!theme.is_active && (
                      <p className="mt-2 text-xs font-medium text-muted-foreground">
                        Currently assigned; inactive for new selections.
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </div>

          {themes.length === 0 && (
            <p
              className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-muted-foreground"
              role="status"
            >
              No active themes are available. You can still save without
              selecting one.
            </p>
          )}
        </>
      )}

      {error && (
        <p aria-live="polite" className="text-sm text-destructive" id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ThemePreview({
  configuration,
}: {
  configuration: ThemeRecord["configuration"] | null;
}) {
  const palette = configuration?.palette;
  const previewStyle = {
    backgroundColor: palette?.background ?? "var(--surface-muted)",
    borderColor: palette?.border ?? "var(--border)",
    color: palette?.foreground ?? "var(--foreground)",
  };
  const accentStyle = {
    backgroundColor: palette?.accent ?? "var(--primary)",
  };
  const surfaceStyle = {
    backgroundColor: palette?.surface ?? "var(--surface)",
  };
  return (
    <div
      aria-hidden="true"
      className="flex h-28 items-center justify-center overflow-hidden rounded-control border p-4"
      style={previewStyle}
    >
      <div
        className="flex w-full max-w-40 flex-col items-center gap-2 rounded-control border p-3"
        style={{ ...surfaceStyle, borderColor: previewStyle.borderColor }}
      >
        <span className="h-1 w-10 rounded-full" style={accentStyle} />
        <span
          className={`text-sm font-semibold ${
            configuration?.typography?.heading === "serif"
              ? "font-serif"
              : "font-sans"
          }`}
          style={{ color: previewStyle.color }}
        >
          Aa
        </span>
        <span
          className="h-px w-16"
          style={{ backgroundColor: previewStyle.borderColor }}
        />
        <span
          className="h-1 w-12 rounded-full opacity-60"
          style={accentStyle}
        />
      </div>
    </div>
  );
}
