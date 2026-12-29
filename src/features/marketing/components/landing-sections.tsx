import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import type { AppLocale } from "@/lib/i18n/locale";
import type { ContactConfig, OrderExperienceOption } from "../content/contact";
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from "../content/contact";
import { getPricingTiers } from "../content/pricing";
import { getMarketingThemes } from "../content/themes";
import type { MarketingTheme } from "../content/themes";
import { getMarketingFeatures } from "../content/features";
import type { FeatureIconKey } from "../content/features";
import { getHowItWorksSteps } from "../content/how-it-works";
import { getFaqItems } from "../content/faq";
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

function getDemoMoments(locale: AppLocale): readonly {
  title: string;
  description: string;
}[] {
  if (locale === "en") {
    return [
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
  }

  return [
    {
      title: "Momen pembuka",
      description:
        "Sampul pembuka menyambut tamu — tirai lembut pada tema scroll, atau amplop bersegel lilin interaktif di Watercolor Voyage.",
    },
    {
      title: "Mempelai & keluarga",
      description:
        "Nama mempelai, nama orang tua, dan catatan singkat yang hangat sebelum rangkaian detail acara dimulai.",
    },
    {
      title: "Acara & lokasi",
      description:
        "Waktu akad dan resepsi, detail lokasi, tautan peta, lengkap dengan hitung mundur otomatis bila diaktifkan.",
    },
    {
      title: "RSVP personal",
      description:
        "Setiap tamu mengonfirmasi kehadiran melalui tautan pribadinya beserta jumlah tamu, dan bisa memperbaruinya kapan saja.",
    },
    {
      title: "Galeri & ucapan",
      description:
        "Foto pilihan berdampingan dengan doa restu tamu yang telah disetujui — keduanya bisa diatur per undangan.",
    },
    {
      title: "Penutup hangat",
      description:
        "Ucapan terima kasih penutup, dilengkapi detail hadiah pernikahan dan musik latar sesuai pengaturan tema.",
    },
  ];
}

function RequestLink({
  contact,
  className,
  label,
  themeName,
  experience,
  locale,
}: {
  contact: ContactConfig;
  className: string;
  label?: string;
  themeName?: string;
  experience?: OrderExperienceOption;
  locale: AppLocale;
}) {
  const resolvedLabel =
    label ?? (locale === "en" ? "Request an Invitation" : "Pesan Undangan");

  if (contact.whatsappNumber) {
    const message = buildOrderWhatsAppMessage({
      experience,
      themeName,
      locale,
    });
    const href = buildWhatsAppUrl(contact.whatsappNumber, message);

    return (
      <a
        className={className}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        {resolvedLabel}
        <ArrowUpRight aria-hidden="true" size={14} />
      </a>
    );
  }

  return (
    <a className={className} href="#contact">
      {resolvedLabel}
      <ArrowRight aria-hidden="true" size={14} />
    </a>
  );
}

function HeroSection({
  contact,
  locale,
}: {
  contact: ContactConfig;
  locale: AppLocale;
}) {
  const isEn = locale === "en";
  const allThemes = getMarketingThemes(locale);
  const heroThemes = HERO_THEME_ORDER.map(
    (slug) => allThemes.find((theme) => theme.slug === slug)!,
  );

  return (
    <section className="mk-hero" aria-labelledby="mk-hero-title">
      <div className="mk-hero-glow" aria-hidden="true" />
      <div className="mk-container mk-hero-layout">
        <MarketingReveal className="mk-hero-copy" variant="up">
          <p className="mk-eyebrow">
            {isEn
              ? "Digital Wedding Invitations"
              : "Undangan Pernikahan Digital"}
          </p>
          <h1 className="mk-display mk-h1" id="mk-hero-title">
            {isEn ? (
              <>
                Many themes. One <em>graceful</em> way to share the day.
              </>
            ) : (
              <>
                Banyak tema. Satu cara <em>anggun</em> berbagi hari bahagia.
              </>
            )}
          </h1>
          <p className="mk-lede mk-hero-lede">
            {isEn
              ? "Weddinc gives couples a curated collection of digital wedding invitations — from quiet editorial stationery to an immersive, scene-by-scene journey — each one personal, elegant and ready to share in any browser."
              : "Weddinc menghadirkan koleksi undangan pernikahan digital terkurasi — dari gaya editorial yang tenang hingga perjalanan antar-scene yang imersif — personal, elegan, dan siap dibagikan di browser mana saja."}
          </p>
          <div className="mk-hero-actions">
            <a className="mk-button mk-button--primary" href="#themes">
              {isEn ? "Explore the themes" : "Jelajahi tema"}
              <ArrowRight aria-hidden="true" size={14} />
            </a>
            <RequestLink
              className="mk-button mk-button--ghost"
              contact={contact}
              label={isEn ? "Request an Invitation" : "Pesan Undangan"}
              locale={locale}
            />
          </div>
          <dl className="mk-hero-stats">
            <div>
              <dt className="mk-hero-stat-value">6</dt>
              <dd className="mk-hero-stat-label">
                {isEn ? "Invitation themes" : "Pilihan tema"}
              </dd>
            </div>
            <div>
              <dt className="mk-hero-stat-value">2</dt>
              <dd className="mk-hero-stat-label">
                {isEn ? "Experience styles" : "Gaya pengalaman"}
              </dd>
            </div>
            <div>
              <dt className="mk-hero-stat-value">11</dt>
              <dd className="mk-hero-stat-label">
                {isEn
                  ? "Scenes in Watercolor Voyage"
                  : "Scene di Watercolor Voyage"}
              </dd>
            </div>
          </dl>
        </MarketingReveal>

        <MarketingReveal className="mk-hero-stage" delay={140} variant="scale">
          <div
            aria-label={
              isEn ? "A sample of available themes" : "Contoh tema yang tersedia"
            }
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
                  <span className="mk-hero-theme-name">
                    {theme.displayName}
                  </span>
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
  locale,
}: {
  theme: MarketingTheme;
  contact: ContactConfig;
  index: number;
  locale: AppLocale;
}) {
  const isEn = locale === "en";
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
                {isEn ? "Open live demo" : "Lihat demo langsung"}
                <ArrowUpRight aria-hidden="true" size={13} />
              </Link>
            )}
            <RequestLink
              className="mk-text-link"
              contact={contact}
              experience={experienceOption}
              label={isEn ? "Order via WhatsApp" : "Pesan via WhatsApp"}
              locale={locale}
              themeName={theme.displayName}
            />
          </div>
        </div>
      </article>
    </MarketingReveal>
  );
}

function ThemeShowcaseSection({
  contact,
  locale,
}: {
  contact: ContactConfig;
  locale: AppLocale;
}) {
  const isEn = locale === "en";
  const themes = getMarketingThemes(locale);

  return (
    <section
      aria-labelledby="mk-themes-title"
      className="mk-section mk-section--themes"
      id="themes"
    >
      <div className="mk-container">
        <SectionHead
          description={
            isEn
              ? "Explore all six invitation themes in one place. Open any live demo to experience the full invitation in your browser, then message us on WhatsApp to order."
              : "Jelajahi keenam tema undangan dalam satu tempat. Buka demo langsung untuk merasakan pengalaman undangan penuh di browser Anda, lalu hubungi kami via WhatsApp untuk memesan."
          }
          eyebrow={
            isEn
              ? "The Collection & Live Demos"
              : "Koleksi Tema & Demo Langsung"
          }
          id="mk-themes-title"
          title={
            isEn
              ? "Themes with a distinct point of view"
              : "Tema dengan karakter yang berbeda"
          }
        />

        <div className="mk-themes-grid">
          {themes.map((theme, index) => (
            <ThemeCard
              contact={contact}
              index={index}
              key={theme.slug}
              locale={locale}
              theme={theme}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparePricingSection({
  contact,
  locale,
}: {
  contact: ContactConfig;
  locale: AppLocale;
}) {
  const isEn = locale === "en";
  const tiers = getPricingTiers(locale);
  const demoMoments = getDemoMoments(locale);

  return (
    <section
      aria-labelledby="mk-guest-experience-title"
      className="mk-section mk-section--experience"
      id="guest-experience"
    >
      <div className="mk-container">
        <SectionHead
          description={
            isEn
              ? "Choose between a classic vertical scroll invitation, the eleven-scene Watercolor Voyage experience, or a bespoke custom theme tailored to your wedding."
              : "Pilih antara undangan scroll vertikal klasik, pengalaman 11 scene Watercolor Voyage, atau tema custom khusus yang dirancang sesuai konsep pernikahan Anda."
          }
          eyebrow={isEn ? "Compare & Pricing" : "Perbandingan & Harga"}
          id="mk-guest-experience-title"
          title={
            isEn
              ? "Two experiences, simple transparent pricing"
              : "Dua gaya pengalaman, harga transparan"
          }
        />

        <div className="mk-pricing-grid">
          {tiers.map((tier, index) => (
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
                  locale={locale}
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
            <p className="mk-eyebrow">
              {isEn
                ? "Included in Every Experience"
                : "Tersedia di Setiap Paket"}
            </p>
            <h3 className="mk-display mk-h4">
              {isEn
                ? "The same six moments, styled by your theme"
                : "Enam momen penting, dibalut gaya tema pilihan Anda"}
            </h3>
          </div>
          <ol className="mk-demo-moments-list">
            {demoMoments.map((moment, index) => (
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

function FeaturesSection({ locale }: { locale: AppLocale }) {
  const isEn = locale === "en";
  const features = getMarketingFeatures(locale);

  return (
    <section
      aria-labelledby="mk-features-title"
      className="mk-section mk-section--features"
      id="features"
    >
      <div className="mk-container">
        <SectionHead
          description={
            isEn
              ? "Every theme carries the same foundation: thoughtful sections that help guests find the details, respond and leave a message."
              : "Setiap tema berdiri di atas fondasi yang sama: bagian-bagian lengkap yang memudahkan tamu menemukan informasi acara, mengonfirmasi kehadiran, dan mengirim doa."
          }
          eyebrow={isEn ? "What You Can Include" : "Fitur Lengkap"}
          id="mk-features-title"
          title={
            isEn
              ? "Thoughtful details, gracefully arranged"
              : "Detail penting, tertata dengan anggun"
          }
        />
        <ul className="mk-features-grid">
          {features.map((feature, index) => {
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

function HowItWorksSection({ locale }: { locale: AppLocale }) {
  const isEn = locale === "en";
  const steps = getHowItWorksSteps(locale);

  return (
    <section
      aria-labelledby="mk-how-title"
      className="mk-section mk-section--how"
      id="how-it-works"
    >
      <div className="mk-container">
        <SectionHead
          description={
            isEn
              ? "Weddinc is arranged personally — there are no customer accounts or checkout. Each invitation is prepared with care and shared through its own links."
              : "Pemesanan Weddinc dilakukan secara personal — tanpa perlu membuat akun atau checkout rumit. Setiap undangan disiapkan dengan teliti dan dibagikan lewat tautannya sendiri."
          }
          eyebrow={isEn ? "How It Works" : "Cara Kerja"}
          id="mk-how-title"
          title={
            isEn
              ? "From an idea to a published invitation"
              : "Dari pilihan tema hingga undangan siap dibagikan"
          }
        />
        <ol className="mk-steps">
          {steps.map((step, index) => (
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

function FaqSection({ locale }: { locale: AppLocale }) {
  const isEn = locale === "en";
  const items = getFaqItems(locale);

  return (
    <section
      aria-labelledby="mk-faq-title"
      className="mk-section mk-section--faq"
      id="faq"
    >
      <div className="mk-container mk-faq-container">
        <SectionHead
          description={
            isEn
              ? "Answers grounded in what Weddinc already does today."
              : "Jawaban singkat mengenai layanan dan fitur yang tersedia di Weddinc."
          }
          eyebrow={isEn ? "Questions" : "Pertanyaan Umum"}
          id="mk-faq-title"
          title={
            isEn
              ? "Frequently asked questions"
              : "Hal yang sering ditanyakan"
          }
        />
        <MarketingReveal variant="up">
          <FaqAccordion items={items} />
        </MarketingReveal>
      </div>
    </section>
  );
}

function ContactSection({
  contact,
  locale,
}: {
  contact: ContactConfig;
  locale: AppLocale;
}) {
  const isEn = locale === "en";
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
        <p className="mk-eyebrow mk-eyebrow--light">
          {isEn ? "Let's Begin" : "Mulai Sekarang"}
        </p>
        <h2 className="mk-display mk-h2 mk-cta-title" id="mk-contact-title">
          {isEn
            ? "Let's create your invitation"
            : "Mari wujudkan undangan pernikahan Anda"}
        </h2>
        <p className="mk-cta-lede">
          {isEn
            ? "Invitations are arranged personally. Share the theme you like and your wedding details, and we will take care of the rest — from preview to published links."
            : "Setiap undangan ditangani secara personal. Bagikan tema yang Anda sukai beserta detail acara, dan kami urus semuanya — dari pratinjau hingga tautan siap dibagikan."}
        </p>
        <div className="mk-cta-actions">
          {whatsappUrl ? (
            <a
              className="mk-button mk-button--light"
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {isEn ? "Message us on WhatsApp" : "Hubungi kami via WhatsApp"}
              <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          ) : (
            <a className="mk-button mk-button--light" href="#themes">
              {isEn ? "Explore the themes" : "Jelajahi tema"}
              <ArrowRight aria-hidden="true" size={14} />
            </a>
          )}
          <a className="mk-button mk-button--ghost-light" href="#how-it-works">
            {isEn ? "How it works" : "Cara kerja"}
          </a>
        </div>
        {!whatsappUrl && (
          <p className="mk-cta-note" role="note">
            {isEn
              ? "Direct WhatsApp ordering is being prepared. The contact link will appear here as soon as the WhatsApp number is published."
              : "Pemesanan langsung via WhatsApp sedang disiapkan. Tautan kontak akan tampil di sini segera setelah nomor aktif."}
          </p>
        )}
      </MarketingReveal>
    </section>
  );
}

export function LandingPage({
  contact,
  locale,
}: {
  contact: ContactConfig;
  locale: AppLocale;
}) {
  return (
    <>
      <HeroSection contact={contact} locale={locale} />
      <ThemeShowcaseSection contact={contact} locale={locale} />
      <ComparePricingSection contact={contact} locale={locale} />
      <FeaturesSection locale={locale} />
      <HowItWorksSection locale={locale} />
      <FaqSection locale={locale} />
      <ContactSection contact={contact} locale={locale} />
    </>
  );
}
