"use client";

import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ErrorInfo,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  InvitationAudioProvider,
  useInvitationAudioController,
} from "@/features/public-invitations/components/invitation-audio-context";
import { InvitationAudioPlayer } from "@/features/public-invitations/components/invitation-audio-player";
import { resolveInvitationLanguage } from "@/features/public-invitations/i18n/invitation-translations";
import type {
  PublicGuestContext,
  PublicInvitation,
} from "@/features/public-invitations/schemas/public-invitation-schema";
import type { ThemeAssetManifest } from "../../assets/asset-schema";
import {
  getActiveAndNextSceneAssetUrls,
  preloadThemeAssetUrls,
  resolveThemeAsset,
} from "../../assets/asset-loader";
import type { SceneDefinition, SceneThemeManifest } from "../../types";
import type { InvitationExperienceMode } from "../types";
import {
  runSceneSequence,
  type SequenceController,
} from "./motion/sequence-runner";
import {
  resolveTransitionForMotionPreference,
  runResolvedTransition,
  type RunningTransition,
} from "./motion/transition-registry";
import styles from "./scene-host.module.css";
import { getRegisteredSceneThemeBundle } from "./scene-theme-registry";
import type { SceneComponentMap } from "./scene-types";

export type SceneHostProps = {
  manifest: SceneThemeManifest;
  scenes: readonly SceneDefinition[];
  sceneComponents?: SceneComponentMap;
  assetManifest?: ThemeAssetManifest;
  invitation: PublicInvitation;
  guest: PublicGuestContext | null;
  rsvpContent?: ReactNode;
  wishesContent?: ReactNode;
  mode?: InvitationExperienceMode;
};

const WHEEL_THRESHOLD = 50;
const WHEEL_RESET_MS = 180;
const SWIPE_DISTANCE_PX = 40;
const SWIPE_MIN_VELOCITY_DISTANCE_PX = 24;
const SWIPE_VELOCITY_PX_PER_MS = 0.3;

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return Boolean(
    target.closest(
      "input, textarea, select, button, a, label, [contenteditable='true'], [role='textbox'], [role='listbox'], [role='option'], [role='combobox'], [role='menu'], [role='menuitem'], [data-swipe-ignore='true']",
    ),
  );
}

function hasActiveModalDialog(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  return Boolean(
    document.querySelector('[role="dialog"], [aria-modal="true"]'),
  );
}

function canScrollInDirection(
  container: HTMLElement | null,
  direction: 1 | -1,
): boolean {
  if (!container) {
    return false;
  }

  const maxScroll = container.scrollHeight - container.clientHeight;
  if (maxScroll <= 2) {
    return false;
  }

  if (direction === 1) {
    return container.scrollTop < maxScroll - 2;
  }

  return container.scrollTop > 2;
}

function hasScrollableAncestorInDirection(
  target: EventTarget | null,
  boundary: HTMLElement | null,
  direction: 1 | -1,
): boolean {
  let node: HTMLElement | null =
    target instanceof HTMLElement ? target : null;

  while (node && node !== boundary) {
    const overflowY = window.getComputedStyle(node).overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      canScrollInDirection(node, direction)
    ) {
      return true;
    }
    node = node.parentElement;
  }

  return canScrollInDirection(boundary, direction);
}

type SceneErrorBoundaryProps = {
  sceneId: string;
  sceneLabel: string;
  headingId: string;
  children: ReactNode;
};

type SceneErrorBoundaryState = {
  hasError: boolean;
};

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      `SceneHost render error in scene "${this.props.sceneId}":`,
      error,
      info.componentStack,
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center"
          role="alert"
        >
          <h2 className="text-base font-medium" id={this.props.headingId}>
            {this.props.sceneLabel} could not be displayed
          </h2>
          <p className="max-w-sm text-sm opacity-75">
            Please continue to the next section or refresh the invitation.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export function SceneHost({
  manifest,
  scenes,
  sceneComponents,
  assetManifest,
  invitation,
  guest,
  rsvpContent,
  wishesContent,
  mode = "public",
}: SceneHostProps) {
  const isContained = mode !== "public";
  const totalScenes = scenes.length;

  const registeredBundle = getRegisteredSceneThemeBundle(manifest.slug);
  const resolvedSceneComponents =
    sceneComponents ?? registeredBundle?.sceneComponents ?? {};
  const resolvedAssetManifest =
    assetManifest ?? registeredBundle?.assetManifest;

  const audioSrc = invitation.settings?.background_music_url ?? null;
  const language = resolveInvitationLanguage(invitation.settings?.language);
  const {
    audioRef,
    isPlaying,
    hasError: audioError,
    onToggle: handleToggleMusic,
    handlePlay,
    handlePause,
    handleEnded,
    handleError,
    contextValue: audioContextValue,
  } = useInvitationAudioController({
    audioSrc,
    allowStartFromGesture: mode === "public",
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const [transitionToken, setTransitionToken] = useState(0);
  const [cloudCurtainRun, setCloudCurtainRun] = useState<{
    token: number;
    durationMs: number;
  } | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const sceneLayerRefs = useRef<Map<string, HTMLElement>>(new Map());
  const headingRefs = useRef<Map<string, HTMLHeadingElement>>(new Map());
  const slotMapsRef = useRef<Map<string, Map<string, HTMLElement>>>(new Map());

  const isTransitioningRef = useRef(false);
  const activeIndexRef = useRef(0);
  const leavingIndexRef = useRef<number | null>(null);
  const directionRef = useRef<1 | -1>(1);
  const transitionTokenRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);
  const didUserNavigateRef = useRef(false);

  const mistAsset = useMemo(
    () =>
      resolvedAssetManifest
        ? resolveThemeAsset(resolvedAssetManifest, "valley-mist")
        : null,
    [resolvedAssetManifest],
  );
  const hasMistAsset = Boolean(mistAsset);

  const activeTransitionRef = useRef<RunningTransition | null>(null);
  const activeSequenceRef = useRef<SequenceController | null>(null);
  const sequenceAbortRef = useRef<AbortController | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  const wheelDeltaRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    target: EventTarget | null;
  } | null>(null);
  const touchStartRef = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    target: EventTarget | null;
  } | null>(null);

  const safeActiveIndex =
    totalScenes > 0 ? Math.min(activeIndex, totalScenes - 1) : 0;

  useEffect(() => {
    activeIndexRef.current = safeActiveIndex;
  }, [safeActiveIndex]);

  // Preload static theme assets for the active scene and immediate next scene
  useEffect(() => {
    if (!resolvedAssetManifest || totalScenes === 0) {
      return;
    }

    const abortController = new AbortController();
    const { allUrls } = getActiveAndNextSceneAssetUrls(
      resolvedAssetManifest,
      scenes,
      safeActiveIndex,
    );

    if (allUrls.length > 0) {
      void preloadThemeAssetUrls(allUrls, abortController.signal);
    }

    return () => {
      abortController.abort();
    };
  }, [resolvedAssetManifest, safeActiveIndex, scenes, totalScenes]);

  // Listen to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      prefersReducedMotionRef.current = mediaQuery.matches;
      setPrefersReducedMotion(mediaQuery.matches);
    };
    syncPreference();

    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  // Lock body scroll ONLY in public mode; never in admin-preview or demo
  useEffect(() => {
    if (isContained) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isContained]);

  const cancelOngoingMotion = useCallback(() => {
    activeTransitionRef.current?.cancel();
    activeTransitionRef.current = null;

    sequenceAbortRef.current?.abort();
    sequenceAbortRef.current = null;

    activeSequenceRef.current?.cancel();
    activeSequenceRef.current = null;

    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  // Clean up all timers and animations on unmount
  useEffect(() => {
    return () => {
      cancelOngoingMotion();
      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };
  }, [cancelOngoingMotion]);

  // Recover active scene visibility after browser tab switching, window
  // minimize/restore, or bfcache pageshow without remounting scenes or
  // resetting audio, envelope, RSVP, gallery, or wishes state.
  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      return;
    }

    const restoreActiveSceneVisibility = () => {
      const currentScene = scenes[activeIndexRef.current];
      if (!currentScene) {
        return;
      }

      cancelOngoingMotion();

      leavingIndexRef.current = null;
      isTransitioningRef.current = false;
      setLeavingIndex(null);
      setCloudCurtainRun(null);
      setIsTransitioning(false);

      const clearElementMotionState = (el: HTMLElement) => {
        if (typeof el.getAnimations === "function") {
          for (const anim of el.getAnimations()) {
            anim.cancel();
          }
        }
        el.style.opacity = "";
        el.style.clipPath = "";
        el.style.transform = "";
        el.style.visibility = "";
      };

      const slotMap = slotMapsRef.current.get(currentScene.id);
      if (slotMap) {
        for (const slotEl of slotMap.values()) {
          clearElementMotionState(slotEl);
          slotEl.dataset.sequenceState = "done";
        }
      }

      const activeLayer = sceneLayerRefs.current.get(currentScene.id);
      if (activeLayer) {
        clearElementMotionState(activeLayer);
        // Nudge Chromium compositor layer repaint after tab/GPU suspension
        // without unmounting React state.
        activeLayer.style.transform = "translateZ(0)";
        void activeLayer.offsetHeight;
        activeLayer.style.transform = "";
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        restoreActiveSceneVisibility();
      }
    };

    const handlePageShow = () => {
      restoreActiveSceneVisibility();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [cancelOngoingMotion, scenes]);

  const goToScene = useCallback(
    (nextIndex: number) => {
      if (totalScenes === 0 || isTransitioningRef.current) {
        return;
      }

      const clamped = Math.max(0, Math.min(totalScenes - 1, nextIndex));
      const current = activeIndexRef.current;

      if (clamped === current) {
        return;
      }

      const nextDirection: 1 | -1 = clamped > current ? 1 : -1;
      const nextToken = transitionTokenRef.current + 1;
      const nextScene = scenes[clamped];
      const nextPlan = resolveTransitionForMotionPreference(
        nextScene.enter,
        prefersReducedMotionRef.current,
        manifest.reducedMotion,
      );

      transitionTokenRef.current = nextToken;
      didUserNavigateRef.current = true;
      isTransitioningRef.current = true;
      leavingIndexRef.current = current;
      directionRef.current = nextDirection;
      setIsTransitioning(true);
      setLeavingIndex(current);
      setActiveIndex(clamped);
      setTransitionToken(nextToken);
      setCloudCurtainRun(
        nextPlan.kind === "motion" &&
          nextPlan.motion.effect === "cloud-curtain" &&
          hasMistAsset
          ? { token: nextToken, durationMs: nextPlan.motion.params.durationMs }
          : null,
      );
    },
    [hasMistAsset, manifest.reducedMotion, scenes, totalScenes],
  );

  const handleNext = useCallback(() => {
    goToScene(activeIndexRef.current + 1);
  }, [goToScene]);

  const handlePrev = useCallback(() => {
    goToScene(activeIndexRef.current - 1);
  }, [goToScene]);

  // Run scene transition and slot sequence strictly ONCE per navigation token.
  // `leavingIndex` is read via ref so clearing it in `finishTransition()` NEVER
  // tears down or re-runs the effect (eliminating duplicate entrance / flicker).
  useEffect(() => {
    if (totalScenes === 0) {
      return;
    }

    const activeScene = scenes[safeActiveIndex];
    const currentLeavingIdx = leavingIndexRef.current;
    const leavingScene =
      currentLeavingIdx !== null ? (scenes[currentLeavingIdx] ?? null) : null;

    cancelOngoingMotion();

    const enteringEl = sceneLayerRefs.current.get(activeScene.id) ?? null;
    const leavingEl = leavingScene
      ? (sceneLayerRefs.current.get(leavingScene.id) ?? null)
      : null;

    const abortController = new AbortController();
    sequenceAbortRef.current = abortController;

    const resolveSlot = (slotName: string) =>
      slotMapsRef.current.get(activeScene.id)?.get(slotName) ?? null;

    const currentToken = transitionTokenRef.current;
    let didFinish = false;
    const finishTransition = () => {
      if (didFinish || abortController.signal.aborted) {
        return;
      }
      didFinish = true;
      leavingIndexRef.current = null;
      setLeavingIndex(null);
      setCloudCurtainRun(null);
      isTransitioningRef.current = false;
      setIsTransitioning(false);

      // Release WAAPI fill once React applies `.sceneActive` / `.sceneInactive`
      // so finished animations never leave a neighbor or active layer stuck at opacity 0.
      // When the tab is hidden, cancel immediately instead of waiting on a suspended rAF.
      const transitionToClear = activeTransitionRef.current;
      activeTransitionRef.current = null;
      if (transitionToClear) {
        if (
          typeof document !== "undefined" &&
          document.visibilityState === "hidden"
        ) {
          transitionToClear.cancel();
        } else {
          window.requestAnimationFrame(() => {
            if (transitionTokenRef.current === currentToken) {
              transitionToClear.cancel();
            }
          });
        }
      }

      if (didUserNavigateRef.current) {
        headingRefs.current.get(activeScene.id)?.focus({ preventScroll: true });
      }
    };

    if (enteringEl && leavingEl) {
      const plan = resolveTransitionForMotionPreference(
        activeScene.enter,
        prefersReducedMotion,
        manifest.reducedMotion,
      );

      const running = runResolvedTransition(plan, {
        enteringEl,
        leavingEl,
        direction: directionRef.current,
      });
      activeTransitionRef.current = running;

      const lockDuration =
        plan.kind === "instant"
          ? 0
          : Math.max(
              manifest.navigation.lockMs,
              plan.kind === "motion" ? plan.motion.params.durationMs : 200,
            );

      if (lockDuration === 0) {
        finishTransition();
      } else {
        void running.finished.then(() => {
          finishTransition();
        });

        lockTimerRef.current = window.setTimeout(() => {
          finishTransition();
        }, Math.min(lockDuration + 80, 1800));
      }
    } else {
      if (enteringEl && typeof enteringEl.getAnimations === "function") {
        for (const anim of enteringEl.getAnimations()) {
          anim.cancel();
        }
        enteringEl.style.opacity = "";
        enteringEl.style.clipPath = "";
        enteringEl.style.transform = "";
      }
      finishTransition();
    }

    if (activeScene.sequence.length > 0) {
      activeSequenceRef.current = runSceneSequence({
        steps: activeScene.sequence,
        resolveSlot,
        prefersReducedMotion,
        signal: abortController.signal,
      });
    }

    return () => {
      abortController.abort();
      cancelOngoingMotion();
    };
  }, [
    cancelOngoingMotion,
    manifest.navigation.lockMs,
    manifest.reducedMotion,
    prefersReducedMotion,
    safeActiveIndex,
    scenes,
    totalScenes,
    transitionToken,
  ]);

  // Wheel navigation with threshold, debounce, and internal scroll-boundary respect
  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl || !manifest.navigation.wheel || totalScenes <= 1) {
      return;
    }

    function handleWheel(event: WheelEvent) {
      if (hasActiveModalDialog()) {
        wheelDeltaRef.current = 0;
        return;
      }

      const activeScene = scenes[activeIndexRef.current];
      // Opening scene (`cover`) is explicitly click-gated via envelope or Open CTA.
      if (activeScene?.id === "cover") {
        wheelDeltaRef.current = 0;
        return;
      }

      if (isTransitioningRef.current) {
        event.preventDefault();
        return;
      }

      const activeLayer = activeScene
        ? (sceneLayerRefs.current.get(activeScene.id) ?? null)
        : null;
      const moveDir: 1 | -1 = event.deltaY >= 0 ? 1 : -1;

      if (canScrollInDirection(activeLayer, moveDir)) {
        wheelDeltaRef.current = 0;
        return;
      }

      wheelDeltaRef.current += event.deltaY;

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }

      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelDeltaRef.current = 0;
        wheelResetTimerRef.current = null;
      }, WHEEL_RESET_MS);

      if (Math.abs(wheelDeltaRef.current) >= WHEEL_THRESHOLD) {
        const step = wheelDeltaRef.current > 0 ? 1 : -1;
        wheelDeltaRef.current = 0;
        event.preventDefault();
        goToScene(activeIndexRef.current + step);
      }
    }

    hostEl.addEventListener("wheel", handleWheel, { passive: false });
    return () => hostEl.removeEventListener("wheel", handleWheel);
  }, [goToScene, manifest.navigation.wheel, scenes, totalScenes]);

  // Keyboard navigation (Arrow keys, PageUp/Down, Home, End) without trapping form inputs
  useEffect(() => {
    if (!manifest.navigation.keys || totalScenes <= 1) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        hasActiveModalDialog()
      ) {
        return;
      }

      if (isInteractiveElement(event.target)) {
        return;
      }

      // Opening scene (`cover`) requires explicit activation via envelope or Open CTA.
      if (scenes[activeIndexRef.current]?.id === "cover") {
        return;
      }

      if (isContained && !hostRef.current?.contains(document.activeElement)) {
        return;
      }

      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
        case "PageDown":
          event.preventDefault();
          goToScene(activeIndexRef.current + 1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
        case "PageUp":
          event.preventDefault();
          goToScene(activeIndexRef.current - 1);
          break;
        case "Home":
          event.preventDefault();
          goToScene(0);
          break;
        case "End":
          event.preventDefault();
          goToScene(totalScenes - 1);
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToScene, isContained, manifest.navigation.keys, scenes, totalScenes]);

  // Native touch swipe navigation for mobile Chrome (Android) & iOS Safari.
  // Dedicated touch listeners avoid Android Chrome `pointercancel` drops while
  // respecting interactive controls, modals, and inner scrollable containers.
  useEffect(() => {
    const hostEl = hostRef.current;
    if (!hostEl || !manifest.navigation.swipe || totalScenes <= 1) {
      return;
    }

    function handleTouchStart(event: TouchEvent) {
      if (
        event.touches.length !== 1 ||
        scenes[activeIndexRef.current]?.id === "cover" ||
        hasActiveModalDialog() ||
        isTransitioningRef.current ||
        isInteractiveElement(event.target)
      ) {
        touchStartRef.current = null;
        return;
      }

      const touch = event.touches[0];
      if (!touch) {
        return;
      }

      touchStartRef.current = {
        id: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        time: performance.now(),
        target: event.target,
      };
    }

    function handleTouchEnd(event: TouchEvent) {
      const start = touchStartRef.current;
      touchStartRef.current = null;

      if (
        !start ||
        scenes[activeIndexRef.current]?.id === "cover" ||
        hasActiveModalDialog() ||
        isTransitioningRef.current
      ) {
        return;
      }

      let endTouch: Touch | null = null;
      for (let i = 0; i < event.changedTouches.length; i += 1) {
        const candidate = event.changedTouches.item(i);
        if (candidate && candidate.identifier === start.id) {
          endTouch = candidate;
          break;
        }
      }

      if (!endTouch) {
        return;
      }

      const deltaY = start.y - endTouch.clientY;
      const deltaX = start.x - endTouch.clientX;
      const elapsed = Math.max(1, performance.now() - start.time);

      if (Math.abs(deltaY) <= Math.abs(deltaX)) {
        return;
      }

      const distance = Math.abs(deltaY);
      const velocity = distance / elapsed;
      const meetsDistance = distance >= SWIPE_DISTANCE_PX;
      const meetsVelocity =
        distance >= SWIPE_MIN_VELOCITY_DISTANCE_PX &&
        velocity >= SWIPE_VELOCITY_PX_PER_MS;

      if (!meetsDistance && !meetsVelocity) {
        return;
      }

      const moveDir: 1 | -1 = deltaY > 0 ? 1 : -1;
      const activeScene = scenes[activeIndexRef.current];
      const activeLayer = activeScene
        ? (sceneLayerRefs.current.get(activeScene.id) ?? null)
        : null;

      if (hasScrollableAncestorInDirection(start.target, activeLayer, moveDir)) {
        return;
      }

      goToScene(activeIndexRef.current + moveDir);
    }

    function handleTouchCancel() {
      touchStartRef.current = null;
    }

    hostEl.addEventListener("touchstart", handleTouchStart, { passive: true });
    hostEl.addEventListener("touchend", handleTouchEnd, { passive: true });
    hostEl.addEventListener("touchcancel", handleTouchCancel, { passive: true });

    return () => {
      hostEl.removeEventListener("touchstart", handleTouchStart);
      hostEl.removeEventListener("touchend", handleTouchEnd);
      hostEl.removeEventListener("touchcancel", handleTouchCancel);
    };
  }, [goToScene, manifest.navigation.swipe, scenes, totalScenes]);

  // Pen/stylus pointer swipe fallback (touch is handled by native touch listeners above)
  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      !manifest.navigation.swipe ||
      event.pointerType === "mouse" ||
      event.pointerType === "touch" ||
      scenes[activeIndexRef.current]?.id === "cover" ||
      hasActiveModalDialog() ||
      isInteractiveElement(event.target)
    ) {
      return;
    }

    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      target: event.target,
    };
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;

    if (
      !start ||
      start.id !== event.pointerId ||
      !manifest.navigation.swipe ||
      scenes[activeIndexRef.current]?.id === "cover" ||
      hasActiveModalDialog() ||
      isTransitioningRef.current
    ) {
      return;
    }

    const deltaY = start.y - event.clientY;
    const deltaX = start.x - event.clientX;
    const elapsed = Math.max(1, performance.now() - start.time);

    if (Math.abs(deltaY) <= Math.abs(deltaX)) {
      return;
    }

    const distance = Math.abs(deltaY);
    const velocity = distance / elapsed;
    if (
      distance < SWIPE_DISTANCE_PX &&
      !(distance >= SWIPE_MIN_VELOCITY_DISTANCE_PX && velocity >= SWIPE_VELOCITY_PX_PER_MS)
    ) {
      return;
    }

    const moveDir: 1 | -1 = deltaY > 0 ? 1 : -1;
    const activeScene = scenes[activeIndexRef.current];
    const activeLayer = activeScene
      ? (sceneLayerRefs.current.get(activeScene.id) ?? null)
      : null;

    if (hasScrollableAncestorInDirection(start.target, activeLayer, moveDir)) {
      return;
    }

    goToScene(activeIndexRef.current + moveDir);
  }

  const createSlotRegistrar = useCallback(
    (sceneId: string) =>
      (slotName: string) =>
      (element: HTMLElement | null) => {
        let map = slotMapsRef.current.get(sceneId);
        if (!map) {
          map = new Map();
          slotMapsRef.current.set(sceneId, map);
        }

        if (element) {
          map.set(slotName, element);
        } else {
          map.delete(slotName);
        }
      },
    [],
  );

  const createHeadingRegistrar = useCallback(
    (sceneId: string) => (el: HTMLHeadingElement | null) => {
      if (el) {
        headingRefs.current.set(sceneId, el);
      } else {
        headingRefs.current.delete(sceneId);
      }
    },
    [],
  );

  if (totalScenes === 0) {
    return (
      <div
        className={`${styles.host} ${isContained ? styles.hostContained : ""}`}
        data-experience-mode={mode}
        data-theme-engine="scene"
        data-theme-slug={manifest.slug}
      >
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
          No scenes are available for this invitation configuration.
        </div>
      </div>
    );
  }

  const activeScene = scenes[safeActiveIndex];

  return (
    <InvitationAudioProvider value={audioContextValue}>
      <div
        ref={hostRef}
        aria-roledescription="scene presentation"
        className={`${styles.host} ${isContained ? styles.hostContained : ""}`}
        data-active-scene={activeScene.id}
        data-experience-mode={mode}
        data-reduced-motion={prefersReducedMotion ? "true" : "false"}
        data-theme-engine="scene"
        data-theme-slug={manifest.slug}
        data-transitioning={isTransitioning ? "true" : "false"}
        onPointerCancel={() => {
          pointerStartRef.current = null;
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        tabIndex={isContained ? 0 : undefined}
      >
        {audioSrc && (
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="none"
            loop
            onPlay={handlePlay}
            onPause={handlePause}
            onEnded={handleEnded}
            onError={handleError}
          />
        )}

        <p aria-live="polite" className={styles.srOnly}>
          Scene {safeActiveIndex + 1} of {totalScenes}: {activeScene.label}
        </p>

        <div className={styles.viewport}>
          {scenes.map((scene, index) => {
            const isActive = index === safeActiveIndex;
            const isLeaving = index === leavingIndex;
            const isNeighbor = Math.abs(index - safeActiveIndex) <= 1;

            if (!isActive && !isLeaving && !isNeighbor) {
              return null;
            }

            const SceneComponent = resolvedSceneComponents[scene.component];
            const headingId = `scene-heading-${scene.id}`;
            const layerStateClass = isActive
              ? styles.sceneActive
              : isLeaving
                ? styles.sceneLeaving
                : styles.sceneInactive;

            return (
              <section
                ref={(el) => {
                  if (el) {
                    sceneLayerRefs.current.set(scene.id, el);
                  } else {
                    sceneLayerRefs.current.delete(scene.id);
                  }
                }}
                aria-hidden={!isActive || undefined}
                aria-labelledby={headingId}
                className={`${styles.sceneLayer} ${layerStateClass}`}
                data-scene-active={isActive ? "true" : "false"}
                data-scene-id={scene.id}
                inert={!isActive ? true : undefined}
                key={scene.id}
              >
                {SceneComponent ? (
                  <SceneErrorBoundary
                    headingId={headingId}
                    sceneId={scene.id}
                    sceneLabel={scene.label}
                  >
                    <SceneComponent
                      guest={guest}
                      headingId={headingId}
                      headingRef={createHeadingRegistrar(scene.id)}
                      invitation={invitation}
                      isActive={isActive}
                      mode={mode}
                      onNext={handleNext}
                      onPrev={handlePrev}
                      registerSlot={createSlotRegistrar(scene.id)}
                      rsvpContent={rsvpContent}
                      scene={scene}
                      sceneIndex={index}
                      totalScenes={totalScenes}
                      wishesContent={wishesContent}
                    />
                  </SceneErrorBoundary>
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                    <h2 id={headingId}>Scene unavailable</h2>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {cloudCurtainRun && mistAsset && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className={styles.cloudCurtainOverlay}
            key={cloudCurtainRun.token}
            style={
              {
                "--cloud-duration": `${cloudCurtainRun.durationMs}ms`,
              } as CSSProperties
            }
          >
            <div className={styles.cloudOpaqueVeil} />
            <div className={`${styles.cloudWing} ${styles.cloudWingLeft}`}>
              <Image
                alt=""
                className={styles.cloudMistImage}
                height={mistAsset.entry.height}
                src={mistAsset.url}
                unoptimized
                width={mistAsset.entry.width}
              />
            </div>
            <div className={`${styles.cloudWing} ${styles.cloudWingRight}`}>
              <Image
                alt=""
                className={styles.cloudMistImage}
                height={mistAsset.entry.height}
                src={mistAsset.url}
                unoptimized
                width={mistAsset.entry.width}
              />
            </div>
          </div>
        )}

        {totalScenes > 1 && activeScene.id !== "cover" && (
          <nav aria-label="Scene progression" className={styles.navBar}>
            <div
              aria-label="Scene indicators"
              className={styles.indicators}
              role="group"
            >
              {scenes.map((scene, index) => {
                const isCurrent = index === safeActiveIndex;
                return (
                  <button
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`Go to scene ${index + 1} of ${totalScenes}: ${scene.label}`}
                    className={`${styles.indicator} ${isCurrent ? styles.indicatorActive : ""}`}
                    disabled={isTransitioning}
                    key={scene.id}
                    onClick={() => goToScene(index)}
                    type="button"
                  >
                    <span aria-hidden="true" className={styles.indicatorLine} />
                  </button>
                );
              })}
            </div>
          </nav>
        )}
        {audioSrc && (
          <InvitationAudioPlayer
            className={styles.audioDock}
            hasError={audioError}
            isPlaying={isPlaying}
            language={language}
            onToggle={handleToggleMusic}
          />
        )}
      </div>
    </InvitationAudioProvider>
  );
}
