import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  giftCardPresetSchema,
  type GiftCardPreset,
} from "@/features/invitations/schemas/settings-schema";
import { buildAdminPreviewSlots } from "@/features/invitations/components/admin-preview-slots";
import { AdminPreviewTabs } from "@/features/invitations/components/admin-preview-tabs";
import {
  buildWatercolorVoyageCompleteFixture,
  buildWatercolorVoyageMinimalFixture,
  watercolorVoyagePreviewGuest,
  type LocalPreviewFixtureVariant,
} from "@/features/themes/custom/watercolor-voyage/__fixtures__/local-preview-fixture";
import { filterScenes } from "@/features/themes/engines/scene/filter-scenes";
import { SceneHost } from "@/features/themes/engines/scene/scene-host";
import { watercolorVoyageManifest } from "@/features/themes/manifests/custom/watercolor-voyage";

type SearchParams = Promise<{
  fixture?: string;
  view?: string;
  preset?: string;
}>;

type HarnessViewMode = "public" | "admin-preview";

async function getLocalOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

export default async function DevWatercolorVoyagePreviewPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const params = await searchParams;
  const fixtureVariant: LocalPreviewFixtureVariant =
    params.fixture === "minimal" ? "minimal" : "complete";
  const viewMode: HarnessViewMode =
    params.view === "admin-preview" ? "admin-preview" : "public";
  const presetParse = giftCardPresetSchema.safeParse(params.preset);
  const cardPreset: GiftCardPreset = presetParse.success
    ? presetParse.data
    : "blue";

  const origin = await getLocalOrigin();
  const invitation =
    fixtureVariant === "minimal"
      ? buildWatercolorVoyageMinimalFixture()
      : buildWatercolorVoyageCompleteFixture(origin, cardPreset);
  const guest =
    fixtureVariant === "complete" ? watercolorVoyagePreviewGuest : null;
  const activeScenes = filterScenes(watercolorVoyageManifest.scenes, invitation);

  const previewSlots = buildAdminPreviewSlots(invitation);

  const publicHarnessSlots = {
    rsvpContent: invitation.settings?.show_rsvp ? (
      <div
        className="space-y-1.5 rounded-xl border border-[#a98653]/30 bg-[#f8f5ef]/85 p-3.5 text-sm text-[#556064]"
        data-dev-harness-slot="rsvp"
      >
        <p className="font-medium text-[#2c3539]">
          In-memory dev harness RSVP slot (no database writes)
        </p>
        <p>
          Guest context: <strong className="text-[#2c3539]">{guest?.name ?? "Public visitor"}</strong>. Real
          RSVP submission requires a database-backed invitation and guest token.
        </p>
      </div>
    ) : undefined,
    wishesContent: invitation.settings?.show_wishes ? (
      <div className="space-y-2 text-sm" data-dev-harness-slot="wishes">
        <p className="rounded-xl border border-[#a98653]/30 bg-[#f8f5ef]/80 px-3 py-2 text-xs text-[#556064]">
          In-memory dev harness Wishes slot (no database writes).
        </p>
        <ul className="space-y-2">
          {invitation.wishes.slice(0, 2).map((wish) => (
            <li
              className="rounded-xl border border-[#a98653]/25 bg-[#f8f5ef]/90 p-3"
              key={`${wish.sender_name}-${wish.created_at}`}
            >
              <p className="font-medium text-[#2c3539]">{wish.sender_name}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-[#556064]">
                {wish.message}
              </p>
            </li>
          ))}
        </ul>
      </div>
    ) : undefined,
  };

  const navLinks = [
    {
      label: "Public · Complete (10 scenes)",
      href: "/dev/watercolor-voyage-preview?view=public&fixture=complete",
      active: viewMode === "public" && fixtureVariant === "complete",
    },
    {
      label: "Public · Minimal (4 scenes)",
      href: "/dev/watercolor-voyage-preview?view=public&fixture=minimal",
      active: viewMode === "public" && fixtureVariant === "minimal",
    },
    {
      label: "Admin Preview · Complete",
      href: "/dev/watercolor-voyage-preview?view=admin-preview&fixture=complete",
      active: viewMode === "admin-preview" && fixtureVariant === "complete",
    },
    {
      label: "Admin Preview · Minimal",
      href: "/dev/watercolor-voyage-preview?view=admin-preview&fixture=minimal",
      active: viewMode === "admin-preview" && fixtureVariant === "minimal",
    },
  ];

  if (viewMode === "public") {
    return (
      <div className="relative min-h-dvh w-full">
        <div
          aria-label="Development preview switcher"
          className="fixed left-3 top-3 z-50 flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-surface/95 px-2.5 py-1.5 text-xs shadow-md backdrop-blur"
          role="region"
        >
          <span className="font-semibold text-foreground">
            DEV ({activeScenes.length} scenes)
          </span>
          {navLinks.map((item) => (
            <Link
              className={`rounded-full px-2.5 py-1 transition-colors ${
                item.active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <SceneHost
          guest={guest}
          invitation={invitation}
          manifest={watercolorVoyageManifest}
          mode="public"
          rsvpContent={publicHarnessSlots.rsvpContent}
          scenes={activeScenes}
          wishesContent={publicHarnessSlots.wishesContent}
        />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="rounded-card border border-primary/30 bg-surface p-5 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Development-Only Preview Harness
            </p>
            <h1 className="mt-1 text-lg font-semibold text-foreground">
              Watercolor Voyage — Admin Preview Verification ({fixtureVariant} ·{" "}
              {activeScenes.length} scenes)
            </h1>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {navLinks.map((item) => (
              <Link
                className={`rounded-control border px-3 py-1.5 text-xs font-medium transition-colors ${
                  item.active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface-muted text-muted-foreground hover:text-foreground"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Uses the real <code>AdminPreviewTabs</code>,{" "}
          <code>buildAdminPreviewSlots()</code>, <code>SceneHost</code>, and{" "}
          <code>filterScenes()</code> without changing{" "}
          <code>watercolorVoyageManifest.status</code> (remains{" "}
          <code>&quot;stub&quot;</code>) or database <code>is_active</code>{" "}
          (remains <code>false</code>).
        </p>
      </div>

      <AdminPreviewTabs
        desktopPreview={
          <SceneHost
            guest={null}
            invitation={invitation}
            manifest={watercolorVoyageManifest}
            mode="admin-preview"
            rsvpContent={previewSlots.rsvpContent}
            scenes={activeScenes}
            wishesContent={previewSlots.wishesContent}
          />
        }
        invitationId={`dev-wv-${fixtureVariant}`}
        invitationTitle={invitation.title}
        mobileFrameSrc={`/dev/watercolor-voyage-preview/frame?fixture=${fixtureVariant}&preset=${cardPreset}`}
      />
    </main>
  );
}
