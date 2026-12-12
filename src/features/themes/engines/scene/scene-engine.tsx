import dynamic from "next/dynamic";
import type { SceneEnginePlaceholderProps } from "../types";
import { filterScenes } from "./filter-scenes";
import { SceneEnginePlaceholder } from "./scene-engine-placeholder";

const DynamicSceneHost = dynamic(
  () => import("./scene-host").then((mod) => mod.SceneHost),
  {
    loading: () => (
      <div
        aria-busy="true"
        className="flex h-[100dvh] w-full items-center justify-center bg-[#f8f5ef] text-sm tracking-wide text-[#5a666c]"
      >
        Loading invitation...
      </div>
    ),
  },
);

export type SceneEngineProps = SceneEnginePlaceholderProps;

export function SceneEngine({
  manifest,
  invitation,
  guest,
  rsvpContent,
  wishesContent,
  mode = "public",
}: SceneEngineProps) {
  if (manifest.status !== "ready" || manifest.scenes.length === 0) {
    return (
      <SceneEnginePlaceholder
        guest={guest}
        invitation={invitation}
        manifest={manifest}
        mode={mode}
        rsvpContent={rsvpContent}
        wishesContent={wishesContent}
      />
    );
  }

  const activeScenes = filterScenes(manifest.scenes, invitation);

  return (
    <DynamicSceneHost
      guest={guest}
      invitation={invitation}
      manifest={manifest}
      mode={mode}
      rsvpContent={rsvpContent}
      scenes={activeScenes}
      wishesContent={wishesContent}
    />
  );
}
