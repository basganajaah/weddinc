import dynamic from "next/dynamic";
import type { SceneEnginePlaceholderProps } from "../types";
import { filterScenes } from "./filter-scenes";
import { SceneEnginePlaceholder } from "./scene-engine-placeholder";

const DynamicSceneHost = dynamic(() =>
  import("./scene-host").then((mod) => mod.SceneHost),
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
