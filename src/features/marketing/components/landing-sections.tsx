import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import type { ContactConfig, OrderExperienceOption } from "../content/contact";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from "../content/contact";
import { PRICING_TIERS } from "../content/pricing";
import { marketingThemes } from "../content/themes";
import type { MarketingTheme } from "../content/themes";
import { marketingFeatures } from "../content/features";
import type { FeatureIconKey } from "../content/features";
import { howItWorksSteps } from "../content/how-it-works";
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
import { ThemePreview } from "./theme-preview";
import { FaqAccordion } from "./faq-accordion";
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

const HERO_THEME_ORDER = [
  "modern-minimal",
  "classic-elegance",
  "botanical-romance",
  "terracotta-sunset",
  "midnight-romance",
  "watercolor-voyage",
] as const;

const DEMO_MOMENTS: readonly {
  title: string;
  description: string;
}[] = [
  {
    title: "Opening moment",
    description:
      "A considered cover invites guests in — a gentle scroll reveal for the scroll-based themes, or a wax-sealed envelope in Watercolor Voyage.",
  },
  {
    title: "Couple & family",
    description:
      "Names, parents and a short personal note set the tone before the details begin.",
  },
  {
    title: "Events & venue",
    description:
      "Ceremony and reception times, venue details and map links, with a live countdown when enabled.",
  },
  {
    title: "Personal RSVP",
    description:
      "Each guest replies through their own link with an attendee count, and can update it later.",
  },
  {
    title: "Gallery & wishes",
    description:
      "Favourite photos beside approved messages from guests — both switchable per invitation.",
  },
  {
    title: "Closing note",
    description:
      "A warm sign-off, with gift details and background music where the theme includes them.",
  },
];

function RequestLink({
  contact,
  className,
  label = "Request an Invitation",
  themeName,
  experience,
}: {
  contact: ContactConfig;
  className: string;
  label?: string;
  themeName?: string;
  experience?: OrderExperienceOption;
}) {
  if (contact.whatsappNumber) {
    const message = buildOrderWhatsAppMessage({ experience, themeName });
    const href = buildWhatsAppUrl(contact.whatsappNumber, message);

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
  const heroThemes = HERO_THEME_ORDER.map(
    (slug) => marketingThemes.find((theme) => theme.slug === slug)!,
  );

  return (
    <section className="mk-hero" aria-labelledby="mk-hero-title">
      <div className="mk-hero-glow" aria-hidden="true" />
      <div className="mk-container mk-hero-layout">
        <MarketingReveal className="mk-hero-copy" variant="up">
          <p className="mk-eyebrow">Digital Wedding Invitations</p>
          <h1 className="mk-display mk-h1" id="mk-hero-title">
            Many themes. One <em>graceful</em> way to share the day.
          </h1>
          <p className="mk-lede mk-hero-lede">
            Weddinc gives couples a curated collection of digital wedding
            invitations — from quiet editorial stationery to an immersive,
            scene-by-scene journey — each one personal, elegant and ready to
            share in any browser.
          </p>
          <div className="mk-hero-actions">
            <a className="mk-button mk-button--primary" href="#themes">
              Explore the themes
              <ArrowRight aria-hidden="true" size={14} />
            </a>
            <RequestLink
              className="mk-button mk-button--ghost"
              contact={contact}
              label="Request an Invitation"
            />
          </div>
          <dl className="mk-hero-stats">
            <div>
              <dt className="mk-hero-stat-value">6</dt>
              <dd className="mk-hero-stat-label">Invitation themes</dd>
            </div>
            <div>
              <dt className="mk-hero-stat-value">2</dt>
              <dd className="mk-hero-stat-label">Experience styles</dd>
            </div>
            <div>
              <dt className="mk-hero-stat-value">11</dt>
              <dd className="mk-hero-stat-label">Scenes in Watercolor Voyage</dd>
            </div>
          </dl>
        </MarketingReveal>

        <MarketingReveal
          className="mk-hero-stage"
          delay={140}
          variant="scale"
        >
          <div
            aria-label="A sample of available themes"
            className="mk-hero-themes"
            role="group"
          >
            {heroThemes.map((theme, index) => (
              <article
                className={`mk-hero-theme mk-hero-theme--${theme.slug}`}
                key={theme.slug}
                style={{ animationDelay: `${index * 600}ms` }}
              >
                <div className="mk-hero-theme-visual">
                  <ThemePreview theme={theme.slug} />
                </div>
                <div className="mk-hero-theme-meta">
                  <span className="mk-hero-theme-name">{theme.displayName}</span>
                  <span className="mk-hero-theme-engine">
                    {theme.engineLabel}
                  </span>
                </div>
              </article>
            ))}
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
      {description && <p className="mk-lede">{description}</p>}
    </MarketingReveal>
  );
}

function ThemeCard({
  theme,
  contact,
  index,
}: {
  theme: MarketingTheme;
  contact: ContactConfig;
  index: number;
}) {
  const isScene = theme.engine === "scene";
  const experienceOption: OrderExperienceOption = isScene
    ? "Scene Experience"
    : "Scroll Landing";

  return (
    <MarketingReveal
      as="div"
      className="mk-theme-card-reveal"
      delay={(index % 3) * 80}
      variant="up"
    >
      <article
        className={`mk-theme-card mk-theme-card--${theme.slug}`}
        data-engine={theme.engine}
      >
        <div className="mk-demo-frame-bar" aria-hidden="true">
          <span className="mk-demo-frame-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="mk-demo-frame-url">{theme.displayName}</span>
        </div>
        <div className="mk-theme-card-visual">
          <ThemePreview theme={theme.slug} />
        </div>
        <div className="mk-theme-card-body">
          <div className="mk-badge-row">
            <span className="mk-badge">{theme.tierLabel}</span>
            <span className={`mk-badge${isScene ? " mk-badge--custom" : ""}`}>
              {theme.engineLabel}
            </span>
          </div>
          <h3 className="mk-display mk-h4">{theme.displayName}</h3>
          <p className="mk-body">{theme.description}</p>
          <div className="mk-theme-card-actions">
            {theme.liveUrl && (
              <Link
                className="mk-button mk-button--primary mk-button--small"
                href={theme.liveUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Open live demo
                <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            )}
            <RequestLink
              className="mk-text-link"
              contact={contact}
              experience={experienceOption}
              label="Order via WhatsApp"
              themeName={theme.displayName}
            />
          </div>
        </div>
      </article>
    </MarketingReveal>
  );
}

function ThemeShowcaseSection({ contact }: { contact: ContactConfig }) {
  return (
    <section
      aria-labelledby="mk-themes-title"
      className="mk-section mk-section--themes"
      id="themes"
    >
      <div className="mk-container">
        <SectionHead
          description="Explore all six invitation themes in one place. Open any live demo to experience the full invitation in your browser, then message us on WhatsApp to order."
          eyebrow="The Collection & Live Demos"
          id="mk-themes-title"
          title="Themes with a distinct point of view"
        />

        <div className="mk-themes-grid">
          {marketingThemes.map((theme, index) => (
            <ThemeCard
              contact={contact}
              index={index}
              key={theme.slug}
              theme={theme}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparePricingSection({ contact }: { contact: ContactConfig }) {
  return (
    <section
      aria-labelledby="mk-guest-experience-title"
      className="mk-section mk-section--experience"
      id="guest-experience"
    >
      <div className="mk-container">
        <SectionHead
          description="Choose between a classic vertical scroll invitation, the eleven-scene Watercolor Voyage experience, or a bespoke custom theme tailored to your wedding."
          eyebrow="Compare & Pricing"
          id="mk-guest-experience-title"
          title="Two experiences, simple transparent pricing"
        />

        <div className="mk-pricing-grid">
          {PRICING_TIERS.map((tier, index) => (
            <MarketingReveal
              as="article"
              className={`mk-pricing-card${tier.featured ? " mk-pricing-card--featured" : ""}`}
              delay={index * 90}
              key={tier.id}
              variant="up"
            >
              <div className="mk-pricing-head">
                <p className="mk-eyebrow">{tier.eyebrow}</p>
                <h3 className="mk-display mk-pricing-title">{tier.name}</h3>
                <p className="mk-display mk-pricing-price">{tier.price}</p>
                <p className="mk-pricing-note">{tier.priceNote}</p>
              </div>

              <p className="mk-body mk-pricing-summary">{tier.summary}</p>

              <ul className="mk-pricing-list">
                {tier.highlights.map((item) => (
                  <li key={item}>
                    <Check
                      aria-hidden="true"
                      className="mk-pricing-check"
                      size={15}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mk-pricing-actions">
                <RequestLink
                  className={`mk-button ${
                    tier.featured ? "mk-button--primary" : "mk-button--ghost"
                  }`}
                  contact={contact}
                  experience={tier.experienceOption}
                  label={tier.ctaLabel}
                  themeName={
                    tier.experienceOption === "Scene Experience"
                      ? "Watercolor Voyage"
                      : tier.experienceOption === "Custom Theme"
                        ? "Custom Theme"
                        : undefined
                  }
                />
              </div>
            </MarketingReveal>
          ))}
        </div>

        <MarketingReveal className="mk-demo-moments" variant="up">
          <div className="mk-demo-moments-head">
            <p className="mk-eyebrow">Included in Every Experience</p>
            <h3 className="mk-display mk-h4">
              The same six moments, styled by your theme
            </h3>
          </div>
          <ol className="mk-demo-moments-list">
            {DEMO_MOMENTS.map((moment, index) => (
              <li key={moment.title}>
                <span aria-hidden="true" className="mk-demo-moment-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h4>{moment.title}</h4>
                <p>{moment.description}</p>
              </li>
            ))}
          </ol>
        </MarketingReveal>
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
          description="Every theme carries the same foundation: thoughtful sections that help guests find the details, respond and leave a message."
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
                delay={(index % 3) * 80}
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
          description="Weddinc is arranged personally — there are no customer accounts or checkout. Each invitation is prepared with care and shared through its own links."
          eyebrow="How It Works"
          id="mk-how-title"
          title="From an idea to a published invitation"
        />
        <ol className="mk-steps">
          {howItWorksSteps.map((step, index) => (
            <MarketingReveal
              as="li"
              className="mk-step"
              delay={index * 100}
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
      <div className="mk-cta-glow" aria-hidden="true" />
      <MarketingReveal className="mk-container mk-cta-inner" variant="up">
        <span aria-hidden="true" className="mk-cta-ornament" />
        <p className="mk-eyebrow mk-eyebrow--light">Let&rsquo;s Begin</p>
        <h2 className="mk-display mk-h2 mk-cta-title" id="mk-contact-title">
          Let&rsquo;s create your invitation
        </h2>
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
      <ComparePricingSection contact={contact} />
      <FeaturesSection />
      <HowItWorksSection />
      <FaqSection />
      <ContactSection contact={contact} />
    </>
  );
}
