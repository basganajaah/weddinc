import { LandingEngine } from "./landing/landing-engine";
import { resolveEngine } from "./resolve-engine";
import { SceneEnginePlaceholder } from "./scene/scene-engine-placeholder";
import type { InvitationExperienceProps } from "./types";

export async function InvitationExperience({
  invitation,
  guest,
  rsvpContent,
  wishesContent,
  mode = "public",
}: InvitationExperienceProps) {
  const resolved = resolveEngine(invitation.theme?.slug);

  if (resolved.engine === "scene") {
    if (resolved.manifest.status !== "ready") {
      return (
        <SceneEnginePlaceholder
          guest={guest}
          invitation={invitation}
          manifest={resolved.manifest}
          mode={mode}
          rsvpContent={rsvpContent}
          wishesContent={wishesContent}
        />
      );
    }

    // Dynamically import the scene engine only for ready scene themes so
    // landing themes never bundle scene-engine code. Scene component maps are
    // resolved strictly on the client side inside SceneHost by manifest slug.
    const { SceneEngine } = await import("./scene/scene-engine");

    return (
      <SceneEngine
        guest={guest}
        invitation={invitation}
        manifest={resolved.manifest}
        mode={mode}
        rsvpContent={rsvpContent}
        wishesContent={wishesContent}
      />
    );
  }

  return (
    <LandingEngine
      guest={guest}
      invitation={invitation}
      manifest={resolved.manifest}
      mode={mode}
      rsvpContent={rsvpContent}
      wishesContent={wishesContent}
    />
  );
}
