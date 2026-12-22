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
 * Uses IntersectionObserver + CSS transitions (no animation dependency) and
 * respects `prefers-reduced-motion` by showing content immediately.
 */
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
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      const frame = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -8% 0px",
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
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
