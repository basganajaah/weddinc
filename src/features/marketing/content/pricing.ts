import type { OrderExperienceOption } from "./contact";

export type PricingTier = {
  id: string;
  eyebrow: string;
  name: string;
  price: string;
  priceNote: string;
  summary: string;
  experienceOption: OrderExperienceOption;
  featured?: boolean;
  ctaLabel: string;
  highlights: readonly string[];
};

/**
 * Simple editorial pricing & experience comparison tiers.
 * Update prices here whenever packages change.
 */
export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: "scroll-landing",
    eyebrow: "Scroll-Based",
    name: "Scroll Landing",
    price: "Rp 30.000",
    priceNote: "Per invitation · one-time",
    summary:
      "Classic vertical scrolling experience across five curated editorial themes — effortless to read on any phone or desktop.",
    experienceOption: "Scroll Landing",
    ctaLabel: "Order Scroll Landing",
    highlights: [
      "Choose from 5 themes (Minimal, Classic, Botanical, Terracotta, Midnight)",
      "Personalized guest links & private RSVP form",
      "Photo gallery, background music & wedding gift card",
      "Moderated wishes & Indonesian / English language option",
    ],
  },
  {
    id: "scene-experience",
    eyebrow: "Immersive · Signature",
    name: "Scene Experience",
    price: "Rp 85.000",
    priceNote: "Per invitation · one-time",
    summary:
      "Full-screen, scene-by-scene storytelling featuring Watercolor Voyage — opening wax-sealed envelope, cloud transitions, and guided navigation.",
    experienceOption: "Scene Experience",
    featured: true,
    ctaLabel: "Order Scene Experience",
    highlights: [
      "11 immersive scenes with Watercolor Voyage artwork",
      "Interactive wax-sealed envelope opening & cloud transitions",
      "Add to Google Calendar & .ics calendar download",
      "Includes all RSVP, wishes carousel, gallery, music & gift features",
    ],
  },
  {
    id: "custom-theme",
    eyebrow: "Bespoke",
    name: "Custom Theme",
    price: "Contact Sales",
    priceNote: "Tailored quote · personal consultation",
    summary:
      "A bespoke visual direction crafted around your wedding palette, stationery motifs, and preferred storytelling flow.",
    experienceOption: "Custom Theme",
    ctaLabel: "Discuss a Custom Theme",
    highlights: [
      "Custom color palette, typography pairing & decorative motifs",
      "Available in either Scroll Landing or Scene Experience",
      "Direct consultation from concept preview to published links",
      "All shared guest links, RSVP, gallery, music & wishes included",
    ],
  },
];
