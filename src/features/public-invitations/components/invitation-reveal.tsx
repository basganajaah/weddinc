"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const InvitationOpenedContext = createContext<boolean>(true);

export function InvitationOpenedProvider({
  isOpened,
  children,
}: {
  isOpened: boolean;
  children: ReactNode;
}) {
  return (
    <InvitationOpenedContext.Provider value={isOpened}>
      {children}
    </InvitationOpenedContext.Provider>
  );
}

export function useInvitationOpened() {
  return useContext(InvitationOpenedContext);
}

type InvitationRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "fade" | "scale";
};

export function InvitationReveal({
  children,
  className,
  delay = 0,
  variant = "up",
}: InvitationRevealProps) {
  const isOpened = useInvitationOpened();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isOpened || isVisible) {
      return;
    }

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      const frame = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const element = containerRef.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -32px 0px",
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [isOpened, isVisible]);

  return (
    <div
      ref={containerRef}
      className={className ? `invitation-reveal ${className}` : "invitation-reveal"}
      data-reveal={variant}
      data-revealed={isVisible ? "true" : "false"}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
