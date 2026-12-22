"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV_LINKS } from "../content/site";

type MobileNavProps = {
  ctaHref: string;
  ctaIsExternal: boolean;
};

/**
 * Accessible mobile navigation. On desktop the links are always visible via
 * CSS; below the breakpoint this client island toggles a disclosure panel.
 */
export function MobileNav({ ctaHref, ctaIsExternal }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function handleOutside(event: PointerEvent) {
      if (
        panelRef.current &&
        event.target instanceof Node &&
        !panelRef.current.contains(event.target) &&
        !(event.target as Element).closest?.("[data-mobile-nav-trigger]")
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handleOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [open]);

  return (
    <div className="mk-mobile-nav">
      <button
        aria-controls="mk-mobile-nav-panel"
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="mk-mobile-nav-trigger"
        data-mobile-nav-trigger
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        {open ? (
          <X aria-hidden="true" size={22} />
        ) : (
          <Menu aria-hidden="true" size={22} />
        )}
      </button>
      <div
        className="mk-mobile-nav-panel"
        data-open={open ? "true" : "false"}
        hidden={!open}
        id="mk-mobile-nav-panel"
        ref={panelRef}
      >
        <nav aria-label="Mobile">
          <ul className="mk-mobile-nav-list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  className="mk-mobile-nav-link"
                  href={link.href}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                className="mk-mobile-nav-link mk-mobile-nav-link--cta"
                href={ctaHref}
                onClick={() => setOpen(false)}
                rel={ctaIsExternal ? "noopener noreferrer" : undefined}
                target={ctaIsExternal ? "_blank" : undefined}
              >
                Request an Invitation
                {ctaIsExternal && (
                  <ArrowUpRight aria-hidden="true" size={14} />
                )}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
