"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { Monitor, Smartphone } from "lucide-react";

type PreviewTab = "desktop" | "mobile";

type AdminPreviewTabsProps = {
  invitationId: string;
  invitationTitle: string;
  desktopPreview: ReactNode;
  mobileFrameSrc?: string;
};

export function AdminPreviewTabs({
  invitationId,
  invitationTitle,
  desktopPreview,
  mobileFrameSrc,
}: AdminPreviewTabsProps) {
  const [activeTab, setActiveTab] = useState<PreviewTab>("desktop");
  const [hasLoadedMobile, setHasLoadedMobile] = useState(false);

  function selectTab(nextTab: PreviewTab) {
    if (nextTab === "mobile" && !hasLoadedMobile) {
      setHasLoadedMobile(true);
    }
    setActiveTab(nextTab);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      selectTab(activeTab === "desktop" ? "mobile" : "desktop");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          aria-label="Preview mode"
          className="inline-flex items-center gap-1 rounded-control border border-border bg-surface-muted p-1"
          role="tablist"
        >
          <button
            aria-controls="admin-preview-panel-desktop"
            aria-selected={activeTab === "desktop"}
            className={`inline-flex min-h-9 items-center gap-2 rounded-[calc(var(--radius-control-value)-2px)] px-3.5 text-sm font-medium transition-colors ${
              activeTab === "desktop"
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            id="admin-preview-tab-desktop"
            onClick={() => selectTab("desktop")}
            onKeyDown={handleKeyDown}
            role="tab"
            tabIndex={activeTab === "desktop" ? 0 : -1}
            type="button"
          >
            <Monitor aria-hidden="true" className="h-4 w-4" />
            <span>Desktop Preview</span>
          </button>

          <button
            aria-controls="admin-preview-panel-mobile"
            aria-selected={activeTab === "mobile"}
            className={`inline-flex min-h-9 items-center gap-2 rounded-[calc(var(--radius-control-value)-2px)] px-3.5 text-sm font-medium transition-colors ${
              activeTab === "mobile"
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            id="admin-preview-tab-mobile"
            onClick={() => selectTab("mobile")}
            onKeyDown={handleKeyDown}
            role="tab"
            tabIndex={activeTab === "mobile" ? 0 : -1}
            type="button"
          >
            <Smartphone aria-hidden="true" className="h-4 w-4" />
            <span>Mobile Preview</span>
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          {activeTab === "desktop"
            ? "Desktop split-screen layout with sticky visual stage and scrollable details."
            : "390 × 844 mobile viewport rendering native responsive styles."}
        </p>
      </div>

      {/* Desktop Preview Panel — stays mounted to preserve open/scroll state */}
      <div
        aria-labelledby="admin-preview-tab-desktop"
        className={activeTab === "desktop" ? "block" : "hidden"}
        id="admin-preview-panel-desktop"
        role="tabpanel"
      >
        <div className="h-[min(82dvh,52rem)] w-full overflow-hidden rounded-card border border-border bg-surface shadow-panel">
          {desktopPreview}
        </div>
      </div>

      {/* Mobile Preview Panel — mounted on first open and preserved across tab switches */}
      <div
        aria-labelledby="admin-preview-tab-mobile"
        className={activeTab === "mobile" ? "block" : "hidden"}
        id="admin-preview-panel-mobile"
        role="tabpanel"
      >
        <div className="flex justify-center rounded-card border border-border bg-surface-muted/50 px-4 py-6 sm:py-8">
          <div className="h-[min(82dvh,844px)] w-[390px] max-w-full overflow-hidden rounded-[1.75rem] border border-border-strong bg-surface shadow-panel">
            {hasLoadedMobile && (
              <iframe
                className="block h-full w-full border-0"
                src={mobileFrameSrc ?? `/admin/preview-frame/${invitationId}`}
                title={`${invitationTitle} mobile preview`}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
