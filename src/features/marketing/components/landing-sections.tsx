import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ContactConfig } from "../content/contact";
import { buildWhatsAppUrl } from "../content/contact";
import { marketingThemes } from "../content/themes";
import { marketingFeatures } from "../content/features";
import type { FeatureIconKey } from "../content/features";
import { howItWorksSteps } from "../content/how-it-works";
import { guestExperienceSteps } from "../content/guest-experience";
import { faqItems } from "../content/faq";
import {
  CalendarDays,
  ClipboardCheck,
  Gift,
  HeartHandshake,
  Images,
  Languages,
  Link2,
  MessageCircleHeart,
  Music,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LandingInvitationPreview } from "./landing-invitation-preview";
import { WatercolorVoyagePreview } from "./watercolor-voyage-preview";
import { GuestExperiencePreview } from "./guest-experience-preview";
import { FaqAccordion } from "./faq-accordion";
import { MarketingOrnament } from "./ornament";
import { MarketingReveal } from "./marketing-reveal";

const FEATURE_ICONS: Record<FeatureIconKey, LucideIcon> = {
  couple: HeartHandshake,
  events: CalendarDays,
  "guest-links": Link2,
  rsvp: ClipboardCheck,
  wishes: MessageCircleHeart,
  gallery: Images,
  music: Music,
  gift: Gift,
  language: Languages,
};

const WATERCOLOR_THEME = marketingThemes.find(
  (theme) => theme.slug === "watercolor-voyage",
);

const LIVE_INVITATION_URL = WATERCOLOR_THEME?.liveUrl ?? null;

function RequestLink({
  contact,
  className,
  label = "Request an Invitation",
  themeName,
}: {
  contact: ContactConfig;
  className: string;
  label?: string;
  themeName?: string;
}) {
  if (contact.whatsappNumber) {
    const message = themeName
      ? `Hello Weddinc, I'm interested in the ${themeName} theme for my wedding invitation.`
      : undefined;
    const href = buildWhatsAppUrl(
      contact.whatsappNumber,
      message,
    );

    return (
      <a
        className={className}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        {label}
        <ArrowUpRight aria-hidden="true" size={14} />
      </a>
    );
  }

  return (
    <a className={className} href="#contact">
      {label}
      <ArrowRight aria-hidden="true" size={14} />
    </a>
  );
}

function HeroSection({ contact }: { contact: ContactConfig }) {
  return (
    <section className="mk-hero" aria-labelledby="mk-hero-title">
      <div className="mk-container mk-hero-grid">
        <MarketingReveal className="mk-hero-copy" variant="up">
          <p className="mk-eyebrow">Digital Wedding Invitations</p>
          <h1 className="mk-display mk-h1" id="mk-hero-title">
            An invitation as <em>personal</em> as the day itself
          </h1>
          <p className="mk-lede mk-hero-lede">
            Weddinc creates elegant, personal wedding invitations that open
            beautifully on every screen — your story, your events, and a
            graceful way for guests to RSVP and leave their wishes.
          </p>
          <div className="mk-hero-actions">
            <RequestLink
              className="mk-button mk-button--primary"
              contact={contact}
            />
            {LIVE_INVITATION_URL && (
              <Link
                className="mk-button mk-button--ghost"
                href={LIVE_INVITATION_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                See a live invitation
                <ArrowUpRight aria-hidden="true" size={14} />
              </Link>
            )}
          </div>
          <p className="mk-hero-note">
            Scroll-based themes and an immersive, scene-by-scene experience.
          </p>
        </MarketingReveal>

        <MarketingReveal
          className="mk-hero-visual"
          delay={140}
          variant="scale"
        >
          <div className="mk-hero-frame">
            <WatercolorVoyagePreview />
          </div>
          <div className="mk-hero-float">
            <LandingInvitationPreview theme="classic-elegance" />
          </div>
        </MarketingReveal>
      </div>
    </section>
  );
}

function SectionHead({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <MarketingReveal className="mk-section-head" variant="up">
      <p className="mk-eyebrow">{eyebrow}</p>
      <h2 className="mk-display mk-h2" id={id}>
        {title}
      </h2>
      <MarketingOrnament className="mk-ornament mk-ornament--center" />
      {description && <p className="mk-lede">{description}</p>}
    </MarketingReveal>
  );
}

function ThemeShowcaseSection({ contact }: { contact: ContactConfig }) {
  const watercolor = marketingThemes.find(
    (theme) => theme.engine === "scene",
  );

  return (
    <section
      aria-labelledby="mk-themes-title"
      className="mk-section mk-section--themes"
      id="themes"
    >
      <div className="mk-container">
        <SectionHead
          description="Each invitation uses one theme. Choose a free scroll-based theme or the custom, scene-based Watercolor Voyage."
          eyebrow="The Collection"
          id="mk-themes-title"
          title="Themes with a distinct point of view"
        />

        <div className="mk-themes-feature">
          {watercolor && (
            <MarketingReveal
              as="article"
              className="mk-theme-feature"
              variant="up"
            >
              <div className="mk-theme-feature-visual">
                <WatercolorVoyagePreview />
              </div>
              <div className="mk-theme-feature-copy">
                <div className="mk-badge-row">
                  <span className="mk-badge mk-badge--custom">
                    {watercolor.tierLabel}
                  </span>
                  <span className="mk-badge">{watercolor.engineLabel}</span>
                </div>
                <h3 className="mk-display mk-h3">{watercolor.displayName}</h3>
                <p className="mk-body">{watercolor.description}</p>
                <p className="mk-theme-detail">
                  A guided journey through eleven scenes — envelope opening,
                  verse, couple, events, venue, music, RSVP, gallery, wishes,
                  gift and closing — presented one screen at a time with
                  explicit navigation and reduced-motion support.
                </p>
                <div className="mk-theme-actions">
                  {watercolor.liveUrl && (
                    <Link
                      className="mk-button mk-button--primary"
                      href={watercolor.liveUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      View a live invitation
                      <ArrowUpRight aria-hidden="true" size={14} />
                    </Link>
                  )}
                  <RequestLink
                    className="mk-button mk-button--ghost"
                    contact={contact}
                    label="Request this theme"
                    themeName={watercolor.displayName}
                  />
                </div>
              </div>
            </MarketingReveal>
          )}
        </div>

        <div className="mk-themes-grid">
          {marketingThemes
            .filter((theme) => theme.engine === "landing")
            .map((theme, index) => (
              <MarketingReveal
                as="div"
                className="mk-theme-card-reveal"
                delay={index * 100}
                key={theme.slug}
                variant="up"
              >
                <article className="mk-theme-card">
                  <div className="mk-theme-card-visual">
                    {theme.slug === "modern-minimal" && (
                      <LandingInvitationPreview theme="modern-minimal" />
                    )}
                    {theme.slug === "classic-elegance" && (
                      <LandingInvitationPreview theme="classic-elegance" />
                    )}
                    {theme.slug === "botanical-romance" && (
                      <LandingInvitationPreview theme="botanical-romance" />
                    )}
                  </div>
                  <div className="mk-theme-card-body">
                    <div className="mk-badge-row">
                      <span className="mk-badge">{theme.tierLabel}</span>
                      <span className="mk-badge">{theme.engineLabel}</span>
                    </div>
                    <h3 className="mk-display mk-h4">{theme.displayName}</h3>
                    <p className="mk-body">{theme.description}</p>
                    <RequestLink
                      className="mk-text-link"
                      contact={contact}
                      label="Request this theme"
                      themeName={theme.displayName}
                    />
                  </div>
                </article>
              </MarketingReveal>
            ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section
      aria-labelledby="mk-features-title"
      className="mk-section mk-section--features"
      id="features"
    >
      <div className="mk-container">
        <SectionHead
          description="Everything below is part of the actual invitation experience — no more, no less."
          eyebrow="What You Can Include"
          id="mk-features-title"
          title="Thoughtful details, gracefully arranged"
        />
        <ul className="mk-features-grid">
          {marketingFeatures.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.iconKey];
            return (
              <MarketingReveal
                as="li"
                className="mk-feature"
                delay={(index % 3) * 90}
                key={feature.title}
                variant="up"
              >
                <span aria-hidden="true" className="mk-feature-icon">
                  <Icon size={20} strokeWidth={1.4} />
                </span>
                <h3 className="mk-display mk-feature-title">
                  {feature.title}
                </h3>
                <p className="mk-body">{feature.description}</p>
              </MarketingReveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section
      aria-labelledby="mk-how-title"
      className="mk-section mk-section--how"
      id="how-it-works"
    >
      <div className="mk-container">
        <SectionHead
          description="Weddinc is arranged personally — there are no customer accounts or checkout. Every order is prepared with care, one invitation at a time."
          eyebrow="How It Works"
          id="mk-how-title"
          title="From an idea to a published invitation"
        />
        <ol className="mk-steps">
          {howItWorksSteps.map((step, index) => (
            <MarketingReveal
              as="li"
              className="mk-step"
              delay={index * 110}
              key={step.number}
              variant="up"
            >
              <span aria-hidden="true" className="mk-step-number">
                {step.number}
              </span>
              <h3 className="mk-display mk-step-title">{step.title}</h3>
              <p className="mk-body">{step.description}</p>
            </MarketingReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function GuestExperienceSection() {
  return (
    <section
      aria-labelledby="mk-experience-title"
      className="mk-section mk-section--experience"
      id="experience"
    >
      <div className="mk-container">
        <SectionHead
          description="A glimpse of how guests move through a published invitation, illustrated with Watercolor Voyage artwork."
          eyebrow="The Guest Journey"
          id="mk-experience-title"
          title="How the invitation unfolds for your guests"
        />
        <ol className="mk-exp-grid">
          {guestExperienceSteps.map((step, index) => (
            <MarketingReveal
              as="li"
              className="mk-exp-card"
              delay={(index % 2) * 120}
              key={step.number}
              variant="up"
            >
              <div className="mk-exp-visual">
                <GuestExperiencePreview kind={step.kind} />
              </div>
              <div className="mk-exp-body">
                <p className="mk-exp-step">
                  <span aria-hidden="true">{step.number}</span>
                  <span className="mk-exp-rule" aria-hidden="true" />
                </p>
                <h3 className="mk-display mk-exp-title">{step.title}</h3>
                <p className="mk-body">{step.description}</p>
              </div>
            </MarketingReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section
      aria-labelledby="mk-faq-title"
      className="mk-section mk-section--faq"
      id="faq"
    >
      <div className="mk-container mk-faq-container">
        <SectionHead
          description="Answers grounded in what Weddinc already does today."
          eyebrow="Questions"
          id="mk-faq-title"
          title="Frequently asked questions"
        />
        <MarketingReveal variant="up">
          <FaqAccordion items={faqItems} />
        </MarketingReveal>
      </div>
    </section>
  );
}

function ContactSection({ contact }: { contact: ContactConfig }) {
  const whatsappUrl = contact.whatsappUrl;

  return (
    <section
      aria-labelledby="mk-contact-title"
      className="mk-cta"
      id="contact"
    >
      <MarketingReveal className="mk-container mk-cta-inner" variant="up">
        <p className="mk-eyebrow mk-eyebrow--light">Let&rsquo;s Begin</p>
        <h2 className="mk-display mk-h2 mk-cta-title" id="mk-contact-title">
          Let&rsquo;s create your invitation
        </h2>
        <MarketingOrnament className="mk-ornament mk-ornament--center mk-ornament--light" />
        <p className="mk-cta-lede">
          Invitations are arranged personally. Share the theme you like and
          your wedding details, and we will take care of the rest — from
          preview to published links.
        </p>
        <div className="mk-cta-actions">
          {whatsappUrl ? (
            <a
              className="mk-button mk-button--light"
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Message us on WhatsApp
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          ) : (
            <a className="mk-button mk-button--light" href="#themes">
              Explore the themes
              <ArrowRight aria-hidden="true" size={14} />
            </a>
          )}
          <a className="mk-button mk-button--ghost-light" href="#how-it-works">
            How it works
          </a>
        </div>
        {!whatsappUrl && (
          <p className="mk-cta-note" role="note">
            Direct WhatsApp ordering is being prepared. The contact link will
            appear here as soon as the WhatsApp number is published.
          </p>
        )}
      </MarketingReveal>
    </section>
  );
}

export function LandingPage({ contact }: { contact: ContactConfig }) {
  return (
    <>
      <HeroSection contact={contact} />
      <ThemeShowcaseSection contact={contact} />
      <FeaturesSection />
      <HowItWorksSection />
      <GuestExperienceSection />
      <FaqSection />
      <ContactSection contact={contact} />
    </>
  );
}
