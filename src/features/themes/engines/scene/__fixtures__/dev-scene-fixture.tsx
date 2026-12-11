"use client";

import { sceneThemeManifestSchema } from "../../../schemas/theme-schema";
import type { SceneThemeManifest } from "../../../types";
import type { SceneComponentMap, SceneComponentProps } from "../scene-types";

/**
 * Developer-only test fixture for validating SceneHost, motion transitions
 * (fade + wipe), slot sequences (fade/rise/draw/reveal), reduced-motion
 * policies (crossfade + instant), scene filtering, and form keyboard access.
 *
 * NOT registered in the production theme manifest registry or database.
 */
export const devSceneFixtureManifest: SceneThemeManifest =
  sceneThemeManifestSchema.parse({
    slug: "dev-scene-fixture",
    tier: "custom",
    engine: "scene",
    displayName: "Dev Scene Fixture",
    manifestVersion: 1,
    status: "ready",
    reducedMotion: "crossfade",
    navigation: {
      wheel: true,
      swipe: true,
      keys: true,
      buttons: true,
      lockMs: 450,
    },
    transitions: {
      "soft-fade": {
        effect: "fade",
        params: { durationMs: 450, easing: "cubic-smooth" },
      },
      "left-wipe": {
        effect: "wipe",
        params: { durationMs: 600, easing: "ease-out", direction: "left" },
      },
      "up-wipe": {
        effect: "wipe",
        params: { durationMs: 550, easing: "ease-in-out", direction: "up" },
      },
    },
    scenes: [
      {
        id: "cover",
        label: "Cover",
        component: "dev-generic-scene",
        enter: {
          effect: "fade",
          params: { durationMs: 450, easing: "cubic-smooth" },
        },
        sequence: [
          { target: "title", effect: "rise", delayMs: 0, durationMs: 450, easing: "cubic-smooth" },
          { target: "subtitle", effect: "fade", delayMs: 120, durationMs: 400, easing: "ease-out" },
          { target: "divider", effect: "draw", delayMs: 220, durationMs: 450, easing: "ease-out" },
        ],
      },
      {
        id: "couple",
        label: "Couple",
        component: "dev-generic-scene",
        enter: {
          effect: "wipe",
          params: { durationMs: 600, easing: "ease-out", direction: "left" },
        },
        sequence: [
          { target: "title", effect: "reveal", delayMs: 0, durationMs: 450, easing: "cubic-smooth" },
        ],
      },
      {
        id: "events",
        label: "Events",
        component: "dev-generic-scene",
        requires: "events",
        enter: {
          effect: "wipe",
          params: { durationMs: 550, easing: "ease-in-out", direction: "up" },
        },
        sequence: [],
      },
      {
        id: "gallery",
        label: "Gallery",
        component: "dev-generic-scene",
        requires: "gallery",
        enter: {
          effect: "fade",
          params: { durationMs: 400, easing: "ease" },
        },
        sequence: [],
      },
      {
        id: "gift",
        label: "Gift",
        component: "dev-generic-scene",
        requires: "gift",
        enter: {
          effect: "fade",
          params: { durationMs: 400, easing: "ease" },
        },
        sequence: [],
      },
      {
        id: "rsvp",
        label: "RSVP",
        component: "dev-rsvp-scene",
        requires: "rsvp",
        enter: {
          effect: "fade",
          params: { durationMs: 450, easing: "ease-out" },
        },
        sequence: [],
      },
      {
        id: "wishes",
        label: "Wishes",
        component: "dev-wishes-scene",
        requires: "wishes",
        enter: {
          effect: "wipe",
          params: { durationMs: 500, easing: "ease-out", direction: "right" },
        },
        sequence: [],
      },
      {
        id: "closing-prayer",
        label: "Closing",
        component: "dev-generic-scene",
        enter: {
          effect: "fade",
          params: { durationMs: 500, easing: "cubic-smooth" },
        },
        sequence: [],
      },
    ],
  });

export const devSceneFixtureInstantManifest: SceneThemeManifest =
  sceneThemeManifestSchema.parse({
    ...devSceneFixtureManifest,
    reducedMotion: "instant",
  });

function DevGenericScene({
  scene,
  headingId,
  headingRef,
  registerSlot,
  invitation,
  onNext,
}: SceneComponentProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <h2
        ref={headingRef}
        className="font-serif text-3xl font-medium"
        id={headingId}
        tabIndex={-1}
      >
        <span ref={registerSlot("title")}>{scene.label}</span>
      </h2>
      <p ref={registerSlot("subtitle")} className="max-w-md text-sm text-muted-foreground">
        {invitation.title}
      </p>
      <div
        ref={registerSlot("divider")}
        aria-hidden="true"
        className="h-px w-24 bg-border-strong"
      />
      {scene.id === "cover" && (
        <button
          className="rounded-full border border-border bg-surface px-5 py-2 text-sm font-medium"
          onClick={onNext}
          type="button"
        >
          Continue
        </button>
      )}
    </div>
  );
}

function DevRsvpScene({
  scene,
  headingId,
  headingRef,
  rsvpContent,
}: SceneComponentProps) {
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 p-8">
      <h2
        ref={headingRef}
        className="font-serif text-3xl font-medium"
        id={headingId}
        tabIndex={-1}
      >
        {scene.label}
      </h2>
      {rsvpContent ?? (
        <p className="text-sm text-muted-foreground">RSVP slot preview.</p>
      )}
    </div>
  );
}

function DevWishesScene({
  scene,
  headingId,
  headingRef,
  wishesContent,
}: SceneComponentProps) {
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center gap-4 p-8">
      <h2
        ref={headingRef}
        className="font-serif text-3xl font-medium"
        id={headingId}
        tabIndex={-1}
      >
        {scene.label}
      </h2>
      {wishesContent ?? (
        <p className="text-sm text-muted-foreground">Wishes slot preview.</p>
      )}
    </div>
  );
}

export const devSceneFixtureComponents: SceneComponentMap = {
  "dev-generic-scene": DevGenericScene,
  "dev-rsvp-scene": DevRsvpScene,
  "dev-wishes-scene": DevWishesScene,
};
