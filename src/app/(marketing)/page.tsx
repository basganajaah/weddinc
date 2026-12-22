import type { Metadata } from "next";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/features/marketing/content/site";
import { getContactConfig } from "@/features/marketing/content/contact";
import {
  LandingFooter,
  LandingHeader,
} from "@/features/marketing/components/landing-chrome";
import { LandingPage } from "@/features/marketing/components/landing-sections";
import "./marketing.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LandingRoutePage() {
  const contact = getContactConfig();

  return (
    <div className="mk-root">
      <noscript>
        <style>{`.mk-reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <a className="mk-skip-link" href="#main">
        Skip to content
      </a>
      <div id="top" />
      <LandingHeader contact={contact} />
      <main id="main">
        <LandingPage contact={contact} />
      </main>
      <LandingFooter contact={contact} />
    </div>
  );
}
