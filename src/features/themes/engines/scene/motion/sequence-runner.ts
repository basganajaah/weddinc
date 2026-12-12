import { z } from "zod";
import {
  transitionEasingSchema,
  type TransitionEasing,
} from "./transition-registry";

export const SEQUENCE_EFFECTS = ["fade", "rise", "draw", "reveal"] as const;
export type SequenceEffect = (typeof SEQUENCE_EFFECTS)[number];

/**
 * Named slot identifier exposed by a scene component (never an arbitrary CSS selector).
 */
export const sceneSlotNameSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]{0,31}$/);

export const sequenceStepSchema = z.object({
  target: sceneSlotNameSchema,
  effect: z.enum(SEQUENCE_EFFECTS),
  delayMs: z.number().int().min(0).max(3000).default(0),
  durationMs: z.number().int().min(100).max(1500).default(500),
  easing: transitionEasingSchema.default("cubic-smooth"),
});

export type SequenceStep = z.infer<typeof sequenceStepSchema>;

export type SequenceController = {
  cancel: () => void;
  finished: Promise<void>;
};

const EASING_CSS_MAP: Readonly<Record<TransitionEasing, string>> = {
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  "cubic-smooth": "cubic-bezier(0.22, 1, 0.36, 1)",
};

function getSequenceKeyframes(effect: SequenceEffect): Keyframe[] {
  switch (effect) {
    case "fade":
      return [{ opacity: 0 }, { opacity: 1 }];
    case "rise":
      return [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "translateY(0)" },
      ];
    case "draw":
      return [
        { opacity: 0, clipPath: "inset(0 100% 0 0)" },
        { opacity: 1, clipPath: "inset(0 0 0 0)" },
      ];
    case "reveal":
      return [
        { opacity: 0, transform: "scale(0.96)" },
        { opacity: 1, transform: "scale(1)" },
      ];
  }
}

function collapseSlotToFinalState(element: HTMLElement) {
  element.style.opacity = "1";
  element.style.transform = "none";
  element.style.clipPath = "none";
  element.dataset.sequenceState = "done";
}

export function runSceneSequence({
  steps,
  resolveSlot,
  prefersReducedMotion,
  signal,
}: {
  steps: readonly SequenceStep[];
  resolveSlot: (slotName: string) => HTMLElement | null;
  prefersReducedMotion: boolean;
  signal?: AbortSignal;
}): SequenceController {
  const validatedSteps = steps.map((step) => sequenceStepSchema.parse(step));

  if (validatedSteps.length === 0 || signal?.aborted) {
    return { cancel: () => {}, finished: Promise.resolve() };
  }

  if (prefersReducedMotion) {
    for (const step of validatedSteps) {
      const el = resolveSlot(step.target);
      if (el) {
        collapseSlotToFinalState(el);
      }
    }
    return { cancel: () => {}, finished: Promise.resolve() };
  }

  const animations: Array<{ anim: Animation; el: HTMLElement }> = [];
  let cancelled = false;

  const resetSlotStyle = (el: HTMLElement) => {
    el.style.opacity = "";
    el.style.transform = "";
    el.style.clipPath = "";
  };

  const cancel = () => {
    if (cancelled) {
      return;
    }
    cancelled = true;
    for (const { anim, el } of animations) {
      anim.cancel();
      resetSlotStyle(el);
      delete el.dataset.sequenceState;
    }
    animations.length = 0;
  };

  if (signal) {
    signal.addEventListener("abort", cancel, { once: true });
  }

  const promises: Promise<void>[] = [];

  for (const step of validatedSteps) {
    const el = resolveSlot(step.target);
    if (!el) {
      continue;
    }

    if (typeof el.getAnimations === "function") {
      for (const existing of el.getAnimations()) {
        existing.cancel();
      }
    }
    resetSlotStyle(el);

    if (typeof el.animate !== "function") {
      collapseSlotToFinalState(el);
      continue;
    }

    el.dataset.sequenceState = "running";
    const anim = el.animate(getSequenceKeyframes(step.effect), {
      delay: step.delayMs,
      duration: step.durationMs,
      easing: EASING_CSS_MAP[step.easing],
      fill: "both",
    });

    animations.push({ anim, el });
    promises.push(
      anim.finished
        .then(() => {
          if (!cancelled) {
            // Release WAAPI fill once finished so CSS naturally keeps the slot visible.
            anim.cancel();
            resetSlotStyle(el);
            el.dataset.sequenceState = "done";
          }
        })
        .catch(() => {
          resetSlotStyle(el);
        }),
    );
  }

  const finished = Promise.all(promises).then(() => {
    if (signal) {
      signal.removeEventListener("abort", cancel);
    }
  });

  return { cancel, finished };
}
