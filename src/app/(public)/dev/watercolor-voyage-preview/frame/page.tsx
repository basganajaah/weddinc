import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  giftCardPresetSchema,
  type GiftCardPreset,
} from "@/features/invitations/schemas/settings-schema";
import { buildAdminPreviewSlots } from "@/features/invitations/components/admin-preview-slots";
import {
  buildWatercolorVoyageCompleteFixture,
  buildWatercolorVoyageMinimalFixture,
  type LocalPreviewFixtureVariant,
} from "@/features/themes/custom/watercolor-voyage/__fixtures__/local-preview-fixture";
import { filterScenes } from "@/features/themes/engines/scene/filter-scenes";
import { SceneHost } from "@/features/themes/engines/scene/scene-host";
import { watercolorVoyageManifest } from "@/features/themes/manifests/custom/watercolor-voyage";

type SearchParams = Promise<{
  fixture?: string;
  preset?: string;
}>;

async function getLocalOrigin(): Promise<string> {
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

export default async function DevWatercolorVoyagePreviewFramePage({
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
  const presetParse = giftCardPresetSchema.safeParse(params.preset);
  const cardPreset: GiftCardPreset = presetParse.success
    ? presetParse.data
    : "blue";

  const origin = await getLocalOrigin();
  const invitation =
    fixtureVariant === "minimal"
      ? buildWatercolorVoyageMinimalFixture()
      : buildWatercolorVoyageCompleteFixture(origin, cardPreset);
  const activeScenes = filterScenes(watercolorVoyageManifest.scenes, invitation);
  const { rsvpContent, wishesContent } = buildAdminPreviewSlots(invitation);

  return (
    <div className="h-dvh w-full overflow-hidden">
      <SceneHost
        guest={null}
        invitation={invitation}
        manifest={watercolorVoyageManifest}
        mode="admin-preview"
        rsvpContent={rsvpContent}
        scenes={activeScenes}
        wishesContent={wishesContent}
      />
    </div>
  );
}
