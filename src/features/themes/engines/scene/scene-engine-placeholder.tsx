import type { SceneEnginePlaceholderProps } from "../types";

export function SceneEnginePlaceholder({
  invitation,
  manifest,
  mode = "public",
}: SceneEnginePlaceholderProps) {
  const isAdminPreview = mode === "admin-preview";

  return (
    <div
      className={
        isAdminPreview
          ? "flex h-full min-h-96 items-center justify-center bg-surface p-8 text-center"
          : "flex min-h-dvh items-center justify-center bg-background p-8 text-center text-foreground"
      }
      data-experience-mode={mode}
      data-theme-engine="scene"
      data-theme-slug={manifest.slug}
    >
      <div className="max-w-md space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Scene theme experience
        </p>
        <h2 className="font-serif text-2xl font-medium text-foreground">
          {isAdminPreview
            ? `${manifest.displayName} is not yet available`
            : "Invitation experience unavailable"}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isAdminPreview
            ? `The scene-based engine for "${manifest.slug}" is not implemented yet. Scene navigation and theme layouts will be added in upcoming subphases.`
            : `The "${invitation.title}" invitation uses a scene-based theme that is not yet available.`}
        </p>
      </div>
    </div>
  );
}
