"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type MarketingRevealVariant = "up" | "fade" | "scale";

type MarketingRevealTag = "div" | "li" | "article";

type MarketingRevealProps = {
  children: ReactNode;
  className?: string;
  variant?: MarketingRevealVariant;
  delay?: number;
  as?: MarketingRevealTag;
};

/**
 * Reveals its children with a subtle fade/slide once they enter the viewport.
 *
 * Uses IntersectionObserver + CSS transitions (no animation dependency),
 * respects `prefers-reduced-motion`, and defensively checks viewport geometry
 * after initial mount / browser scroll restoration (e.g. normal F5 refresh)
 * so content can never remain permanently stuck at `opacity: 0`.
 */
function isElementInOrAboveViewport(element: HTMLElement): boolean {
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight;
  if (viewportHeight <= 0) {
    return true;
  }

  const rect = element.getBoundingClientRect();
  return rect.top <= viewportHeight * 0.98;
}

export function MarketingReveal({
  children,
  className,
  variant = "up",
  delay = 0,
  as = "div",
}: MarketingRevealProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (revealed) {
      return;
    }

    const element = elementRef.current;

    if (
      !element ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      isElementInOrAboveViewport(element)
    ) {
      const frame = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(frame);
    }

    let rafOuter: number | null = null;
    let rafInner: number | null = null;
    let disposed = false;

    const cleanup = () => {
      if (disposed) {
        return;
      }
      disposed = true;
      observer.disconnect();
      window.removeEventListener("pageshow", checkAfterRestore);
      if (rafOuter !== null) {
        window.cancelAnimationFrame(rafOuter);
        rafOuter = null;
      }
      if (rafInner !== null) {
        window.cancelAnimationFrame(rafInner);
        rafInner = null;
      }
    };

    const reveal = () => {
      cleanup();
      setRevealed(true);
    };

    const checkAfterRestore = () => {
      if (!disposed && isElementInOrAboveViewport(element)) {
        reveal();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) =>
              entry.isIntersecting ||
              entry.boundingClientRect.top <=
                (window.innerHeight || document.documentElement.clientHeight),
          )
        ) {
          reveal();
        }
      },
      {
        threshold: 0,
        rootMargin: "0px 0px -4% 0px",
      },
    );

    observer.observe(element);
    window.addEventListener("pageshow", checkAfterRestore);

    // One-shot post-layout check catches browser scroll restoration on F5
    // that settles one frame after initial hydration without polling.
    rafOuter = window.requestAnimationFrame(() => {
      rafOuter = null;
      rafInner = window.requestAnimationFrame(() => {
        rafInner = null;
        checkAfterRestore();
      });
    });

    return cleanup;
  }, [revealed]);

  const shared = {
    className: `mk-reveal${className ? ` ${className}` : ""}`,
    "data-reveal": variant,
    "data-revealed": revealed ? "true" : "false",
  } as const;

  const style =
    delay > 0
      ? ({ "--mk-reveal-delay": `${delay}ms` } as CSSProperties)
      : undefined;

  const setRef = (node: HTMLElement | null) => {
    elementRef.current = node;
  };

  if (as === "li") {
    return (
      <li ref={setRef} style={style} {...shared}>
        {children}
      </li>
    );
  }

  if (as === "article") {
    return (
      <article ref={setRef} style={style} {...shared}>
        {children}
      </article>
    );
  }

  return (
    <div ref={setRef} style={style} {...shared}>
      {children}
    </div>
  );
}
