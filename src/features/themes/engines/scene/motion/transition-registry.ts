import { z } from "zod";

export const TRANSITION_EASINGS = [
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "cubic-smooth",
] as const;

export type TransitionEasing = (typeof TRANSITION_EASINGS)[number];

export const WIPE_DIRECTIONS = ["left", "right", "up", "down"] as const;
export type WipeDirection = (typeof WIPE_DIRECTIONS)[number];

export const REDUCED_MOTION_POLICIES = ["crossfade", "instant"] as const;
export type ReducedMotionPolicy = (typeof REDUCED_MOTION_POLICIES)[number];

const EASING_CSS_MAP: Readonly<Record<TransitionEasing, string>> = {
  ease: "ease",
  "ease-in": "ease-in",
  "ease-out": "ease-out",
  "ease-in-out": "ease-in-out",
  "cubic-smooth": "cubic-bezier(0.22, 1, 0.36, 1)",
};

export const transitionEasingSchema = z.enum(TRANSITION_EASINGS);
export const wipeDirectionSchema = z.enum(WIPE_DIRECTIONS);
export const reducedMotionPolicySchema = z.enum(REDUCED_MOTION_POLICIES);

export const fadeTransitionParamsSchema = z.object({
  durationMs: z.number().int().min(150).max(1500).default(500),
  easing: transitionEasingSchema.default("cubic-smooth"),
});

export const wipeTransitionParamsSchema = z.object({
  durationMs: z.number().int().min(150).max(1500).default(650),
  easing: transitionEasingSchema.default("cubic-smooth"),
  direction: wipeDirectionSchema.default("left"),
});

export const cloudCurtainTransitionParamsSchema = z.object({
  durationMs: z.number().int().min(350).max(1500).default(760),
  easing: transitionEasingSchema.default("cubic-smooth"),
});

export type FadeTransitionParams = z.infer<typeof fadeTransitionParamsSchema>;
export type WipeTransitionParams = z.infer<typeof wipeTransitionParamsSchema>;
export type CloudCurtainTransitionParams = z.infer<
  typeof cloudCurtainTransitionParamsSchema
>;

export const fadeMotionRefSchema = z.object({
  effect: z.literal("fade"),
  params: fadeTransitionParamsSchema.default({
    durationMs: 500,
    easing: "cubic-smooth",
  }),
});

export const wipeMotionRefSchema = z.object({
  effect: z.literal("wipe"),
  params: wipeTransitionParamsSchema.default({
    durationMs: 650,
    easing: "cubic-smooth",
    direction: "left",
  }),
});

export const cloudCurtainMotionRefSchema = z.object({
  effect: z.literal("cloud-curtain"),
  params: cloudCurtainTransitionParamsSchema.default({
    durationMs: 760,
    easing: "cubic-smooth",
  }),
});

export const motionRefSchema = z.discriminatedUnion("effect", [
  fadeMotionRefSchema,
  wipeMotionRefSchema,
  cloudCurtainMotionRefSchema,
]);

export type MotionRef = z.infer<typeof motionRefSchema>;
export type TransitionName = MotionRef["effect"];

export type TransitionRunContext = {
  enteringEl: HTMLElement;
  leavingEl: HTMLElement | null;
  direction: 1 | -1;
};

export type RunningTransition = {
  cancel: () => void;
  finished: Promise<void>;
};

export type ResolvedTransitionPlan =
  | { kind: "instant" }
  | { kind: "crossfade"; durationMs: number; easing: TransitionEasing }
  | { kind: "motion"; motion: MotionRef };

function clearElementAnimations(element: HTMLElement) {
  if (typeof element.getAnimations === "function") {
    for (const anim of element.getAnimations()) {
      anim.cancel();
    }
  }
  element.style.opacity = "";
  element.style.clipPath = "";
  element.style.transform = "";
}

function runWaapi(
  element: HTMLElement,
  keyframes: Keyframe[],
  durationMs: number,
  easing: TransitionEasing,
): Animation | null {
  clearElementAnimations(element);

  if (typeof element.animate !== "function") {
    return null;
  }

  return element.animate(keyframes, {
    duration: durationMs,
    easing: EASING_CSS_MAP[easing],
    fill: "both",
  });
}

function wrapAnimations(animations: Array<Animation | null>): RunningTransition {
  const active = animations.filter(
    (anim): anim is Animation => anim !== null,
  );

  if (active.length === 0) {
    return {
      cancel: () => {},
      finished: Promise.resolve(),
    };
  }

  const finished = Promise.all(
    active.map((anim) => anim.finished.catch(() => undefined)),
  ).then(() => undefined);

  return {
    cancel: () => {
      for (const anim of active) {
        anim.cancel();
      }
    },
    finished,
  };
}

function getWipeStartClip(direction: WipeDirection): string {
  switch (direction) {
    case "left":
      return "inset(0 0 0 100%)";
    case "right":
      return "inset(0 100% 0 0)";
    case "up":
      return "inset(100% 0 0 0)";
    case "down":
      return "inset(0 0 100% 0)";
  }
}

export const transitionRegistry = {
  fade: {
    paramsSchema: fadeTransitionParamsSchema,
    run: (
      ctx: TransitionRunContext,
      rawParams: FadeTransitionParams,
    ): RunningTransition => {
      const params = fadeTransitionParamsSchema.parse(rawParams);
      const enterAnim = runWaapi(
        ctx.enteringEl,
        [{ opacity: 0 }, { opacity: 1 }],
        params.durationMs,
        params.easing,
      );
      const leaveAnim = ctx.leavingEl
        ? runWaapi(
            ctx.leavingEl,
            [{ opacity: 1 }, { opacity: 0 }],
            params.durationMs,
            params.easing,
          )
        : null;

      return wrapAnimations([enterAnim, leaveAnim]);
    },
  },
  wipe: {
    paramsSchema: wipeTransitionParamsSchema,
    run: (
      ctx: TransitionRunContext,
      rawParams: WipeTransitionParams,
    ): RunningTransition => {
      const params = wipeTransitionParamsSchema.parse(rawParams);
      const startClip = getWipeStartClip(params.direction);
      const enterAnim = runWaapi(
        ctx.enteringEl,
        [
          { clipPath: startClip, opacity: 0.92 },
          { clipPath: "inset(0 0 0 0)", opacity: 1 },
        ],
        params.durationMs,
        params.easing,
      );
      const leaveAnim = ctx.leavingEl
        ? runWaapi(
            ctx.leavingEl,
            [{ opacity: 1 }, { opacity: 0.35 }],
            params.durationMs,
            params.easing,
          )
        : null;

      return wrapAnimations([enterAnim, leaveAnim]);
    },
  },
  "cloud-curtain": {
    paramsSchema: cloudCurtainTransitionParamsSchema,
    run: (
      ctx: TransitionRunContext,
      rawParams: CloudCurtainTransitionParams,
    ): RunningTransition => {
      const params = cloudCurtainTransitionParamsSchema.parse(rawParams);
      // Coordinated crossfade behind the sweeping cloud-curtain overlay:
      // outgoing scene stays visible until mist veils center, then incoming
      // scene reveals cleanly as clouds part.
      const enterAnim = runWaapi(
        ctx.enteringEl,
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: 0.34 },
          { opacity: 1, offset: 0.72 },
          { opacity: 1, offset: 1 },
        ],
        params.durationMs,
        params.easing,
      );
      const leaveAnim = ctx.leavingEl
        ? runWaapi(
            ctx.leavingEl,
            [
              { opacity: 1, offset: 0 },
              { opacity: 1, offset: 0.36 },
              { opacity: 0, offset: 0.68 },
              { opacity: 0, offset: 1 },
            ],
            params.durationMs,
            params.easing,
          )
        : null;

      return wrapAnimations([enterAnim, leaveAnim]);
    },
  },
} as const;

export function resolveTransitionForMotionPreference(
  motion: MotionRef,
  prefersReducedMotion: boolean,
  policy: ReducedMotionPolicy,
): ResolvedTransitionPlan {
  const validated = motionRefSchema.parse(motion);

  if (!prefersReducedMotion) {
    return { kind: "motion", motion: validated };
  }

  if (policy === "instant") {
    return { kind: "instant" };
  }

  return {
    kind: "crossfade",
    durationMs: 180,
    easing: "ease-out",
  };
}

export function runResolvedTransition(
  plan: ResolvedTransitionPlan,
  ctx: TransitionRunContext,
): RunningTransition {
  if (plan.kind === "instant") {
    return {
      cancel: () => {},
      finished: Promise.resolve(),
    };
  }

  if (plan.kind === "crossfade") {
    return transitionRegistry.fade.run(ctx, {
      durationMs: plan.durationMs,
      easing: plan.easing,
    });
  }

  if (plan.motion.effect === "wipe") {
    return transitionRegistry.wipe.run(ctx, plan.motion.params);
  }

  if (plan.motion.effect === "cloud-curtain") {
    return transitionRegistry["cloud-curtain"].run(ctx, plan.motion.params);
  }

  return transitionRegistry.fade.run(ctx, plan.motion.params);
}
