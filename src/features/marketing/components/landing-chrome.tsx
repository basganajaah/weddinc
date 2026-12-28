import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS } from "../content/site";
import type { ContactConfig } from "../content/contact";
import { MarketingLogo } from "./marketing-logo";
import { MobileNav } from "./mobile-nav";

type LandingHeaderProps = {
  contact: ContactConfig;
};

export function LandingHeader({ contact }: LandingHeaderProps) {
  const isWhatsApp = Boolean(contact.whatsappUrl);
  const ctaHref = contact.whatsappUrl ?? "#contact";

  return (
    <header className="mk-header">
      <div className="mk-container mk-header-inner">
        <a aria-label="Weddinc — back to top" className="mk-brand" href="#top">
          <MarketingLogo />
        </a>

        <nav aria-label="Primary" className="mk-nav">
          <ul className="mk-nav-list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a className="mk-nav-link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mk-header-actions">
          <Link
            className="mk-button mk-button--ghost mk-button--small mk-header-login"
            href="/admin/login"
          >
            Login
          </Link>
          <a
            className="mk-button mk-button--primary mk-button--small mk-header-cta"
            href={ctaHref}
            rel={isWhatsApp ? "noopener noreferrer" : undefined}
            target={isWhatsApp ? "_blank" : undefined}
          >
            Request an Invitation
          </a>
          <MobileNav
            ctaHref={ctaHref}
            ctaIsExternal={isWhatsApp}
            links={NAV_LINKS}
          />
        </div>
      </div>
    </header>
  );
}

type LandingFooterProps = {
  contact: ContactConfig;
};

export function LandingFooter({ contact }: LandingFooterProps) {
  const year = new Date().getFullYear();
  const isWhatsApp = Boolean(contact.whatsappUrl);

  return (
    <footer className="mk-footer">
      <div className="mk-container mk-footer-inner">
        <div className="mk-footer-brand">
          <MarketingLogo variant="light" />
          <p className="mk-footer-tagline">
            Elegant digital wedding invitations for every guest, on every
            screen.
          </p>
        </div>

        <nav aria-label="Footer" className="mk-footer-nav">
          <p className="mk-footer-heading">Explore</p>
          <ul className="mk-footer-list">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a className="mk-footer-link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                className="mk-footer-link"
                href={contact.whatsappUrl ?? "#contact"}
                rel={isWhatsApp ? "noopener noreferrer" : undefined}
                target={isWhatsApp ? "_blank" : undefined}
              >
                Contact
              </a>
            </li>
          </ul>
        </nav>

        <div className="mk-footer-meta">
          <Link className="mk-footer-link mk-footer-admin" href="/admin/login">
            Admin sign in
            <ArrowUpRight aria-hidden="true" size={12} />
          </Link>
          <p className="mk-footer-copy">
            &copy; {year} Weddinc. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
