import Link from "next/link";
import { ArrowUp, ArrowUpRight, MessageCircle } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { AppLocale } from "@/lib/i18n/locale";
import { getNavLinks, getSiteCopy } from "../content/site";
import { getMarketingThemes } from "../content/themes";
import type { ContactConfig } from "../content/contact";
import { MarketingLogo } from "./marketing-logo";
import { MobileNav } from "./mobile-nav";

type LandingHeaderProps = {
  contact: ContactConfig;
  locale: AppLocale;
};

export function LandingHeader({ contact, locale }: LandingHeaderProps) {
  const isWhatsApp = Boolean(contact.whatsappUrl);
  const ctaHref = contact.whatsappUrl ?? "#contact";
  const navLinks = getNavLinks(locale);
  const site = getSiteCopy(locale);

  return (
    <header className="mk-header">
      <div className="mk-container mk-header-inner">
        <a aria-label={site.backToTopAria} className="mk-brand" href="#top">
          <MarketingLogo />
        </a>

        <nav aria-label={locale === "en" ? "Primary" : "Navigasi utama"} className="mk-nav">
          <ul className="mk-nav-list">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a className="mk-nav-link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mk-header-actions">
          <LanguageSwitcher className="mk-header-lang" variant="marketing" />
          <Link
            className="mk-button mk-button--ghost mk-button--small mk-header-login"
            href="/admin/login"
          >
            {site.login}
          </Link>
          <a
            className="mk-button mk-button--primary mk-button--small mk-header-cta"
            href={ctaHref}
            rel={isWhatsApp ? "noopener noreferrer" : undefined}
            target={isWhatsApp ? "_blank" : undefined}
          >
            {site.requestInvitation}
          </a>
          <MobileNav
            adminLoginLabel={site.adminLogin}
            closeMenuLabel={site.closeNavAria}
            ctaHref={ctaHref}
            ctaIsExternal={isWhatsApp}
            ctaLabel={site.requestInvitation}
            languageLabel={site.languageLabel}
            links={navLinks}
            openMenuLabel={site.openNavAria}
          />
        </div>
      </div>
    </header>
  );
}

type LandingFooterProps = {
  contact: ContactConfig;
  locale: AppLocale;
};

export function LandingFooter({ contact, locale }: LandingFooterProps) {
  const year = new Date().getFullYear();
  const isWhatsApp = Boolean(contact.whatsappUrl);
  const navLinks = getNavLinks(locale);
  const themes = getMarketingThemes(locale);
  const isEn = locale === "en";

  return (
    <footer className="mk-footer">
      <div aria-hidden="true" className="mk-footer-glow" />

      <div className="mk-container mk-footer-shell">
        <div className="mk-footer-grid">
          <div className="mk-footer-brand">
            <MarketingLogo variant="light" />
            <p className="mk-footer-tagline">
              {isEn
                ? "Curated digital wedding stationery — from quiet scroll-based editions to an immersive scene-by-scene journey, tailored personally for every couple."
                : "Undangan pernikahan digital terkurasi — dari edisi berbasis scroll yang tenang hingga perjalanan antar-scene yang imersif, disiapkan secara personal untuk setiap pasangan."}
            </p>
            {contact.whatsappUrl && (
              <a
                className="mk-footer-concierge"
                href={contact.whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <MessageCircle aria-hidden="true" size={14} />
                <span>
                  {isEn ? "WhatsApp Concierge" : "Konsultasi WhatsApp"}
                </span>
                <ArrowUpRight aria-hidden="true" size={13} />
              </a>
            )}
          </div>

          <nav
            aria-label={isEn ? "Theme demos" : "Demo tema"}
            className="mk-footer-col"
          >
            <p className="mk-footer-heading">
              {isEn ? "Collection" : "Koleksi Tema"}
            </p>
            <ul className="mk-footer-list">
              {themes.map((theme) => (
                <li key={theme.slug}>
                  {theme.liveUrl ? (
                    <Link className="mk-footer-link" href={theme.liveUrl}>
                      <span>{theme.displayName}</span>
                      {theme.engine === "scene" && (
                        <span className="mk-footer-tag">Scene</span>
                      )}
                    </Link>
                  ) : (
                    <a className="mk-footer-link" href="#themes">
                      <span>{theme.displayName}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label={isEn ? "Footer navigation" : "Navigasi footer"}
            className="mk-footer-col"
          >
            <p className="mk-footer-heading">
              {isEn ? "Navigation" : "Navigasi"}
            </p>
            <ul className="mk-footer-list">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a className="mk-footer-link" href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="mk-footer-link" href="#how-it-works">
                  {isEn ? "How it works" : "Cara kerja"}
                </a>
              </li>
              <li>
                <a
                  className="mk-footer-link"
                  href={contact.whatsappUrl ?? "#contact"}
                  rel={isWhatsApp ? "noopener noreferrer" : undefined}
                  target={isWhatsApp ? "_blank" : undefined}
                >
                  {isEn ? "Order via WhatsApp" : "Pesan via WhatsApp"}
                  {isWhatsApp && <ArrowUpRight aria-hidden="true" size={12} />}
                </a>
              </li>
            </ul>
          </nav>

          <div className="mk-footer-col">
            <p className="mk-footer-heading">
              {isEn ? "Studio Notes" : "Catatan Studio"}
            </p>
            <dl className="mk-footer-notes">
              <div>
                <dt>{isEn ? "Languages" : "Bahasa"}</dt>
                <dd>
                  {isEn
                    ? "English & Bahasa Indonesia"
                    : "Bahasa Indonesia & Inggris"}
                </dd>
              </div>
              <div>
                <dt>{isEn ? "Formats" : "Format"}</dt>
                <dd>Scroll Landing &amp; Scene Experience</dd>
              </div>
              <div>
                <dt>{isEn ? "Delivery" : "Pengiriman"}</dt>
                <dd>
                  {isEn
                    ? "Personal guest links, mobile & desktop"
                    : "Tautan tamu personal, ponsel & desktop"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div aria-hidden="true" className="mk-footer-wordmark-wrap">
          <span className="mk-footer-wordmark">Weddinc</span>
        </div>

        <div className="mk-footer-bottom">
          <p className="mk-footer-copy">
            &copy; {year} Weddinc.{" "}
            {isEn
              ? "Crafted for modern celebrations."
              : "Dirancang untuk perayaan modern."}
          </p>

          <div className="mk-footer-bottom-links">
            <Link className="mk-footer-subtle-link" href="/admin/login">
              {isEn ? "Admin sign in" : "Masuk admin"}
              <ArrowUpRight aria-hidden="true" size={12} />
            </Link>
            <span aria-hidden="true" className="mk-footer-sep" />
            <a className="mk-footer-subtle-link" href="#top">
              {isEn ? "Back to top" : "Kembali ke atas"}
              <ArrowUp aria-hidden="true" size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
