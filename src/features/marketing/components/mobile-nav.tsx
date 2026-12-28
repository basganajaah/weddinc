"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import type { NavLink } from "../content/site";

type MobileNavProps = {
  links: readonly NavLink[];
  ctaHref: string;
  ctaIsExternal: boolean;
};

/**
 * Accessible mobile navigation. Receives `links` from the Server Component
 * header so SSR and client hydration always render identical navigation items.
 */
export function MobileNav({ links, ctaHref, ctaIsExternal }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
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
        ref={triggerRef}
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
            {links.map((link) => (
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
            <li aria-hidden="true" className="mk-mobile-nav-divider" />
            <li>
              <Link
                className="mk-mobile-nav-link mk-mobile-nav-link--muted"
                href="/admin/login"
                onClick={() => setOpen(false)}
              >
                Admin Login
              </Link>
            </li>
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
