import type { AppLocale } from "@/lib/i18n/locale";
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

const PRICING_TIERS_EN: readonly PricingTier[] = [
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

const PRICING_TIERS_ID: readonly PricingTier[] = [
  {
    id: "scroll-landing",
    eyebrow: "Berbasis Scroll",
    name: "Scroll Landing",
    price: "Rp 30.000",
    priceNote: "Per undangan · sekali bayar",
    summary:
      "Pengalaman gulir vertikal klasik dengan lima pilihan tema editorial terkurasi — nyaman dibaca di ponsel maupun desktop.",
    experienceOption: "Scroll Landing",
    ctaLabel: "Pesan Scroll Landing",
    highlights: [
      "Pilih dari 5 tema (Minimal, Classic, Botanical, Terracotta, Midnight)",
      "Tautan tamu personal & formulir RSVP privat",
      "Galeri foto, musik latar & kartu hadiah pernikahan",
      "Moderasi ucapan & pilihan bahasa Indonesia / Inggris",
    ],
  },
  {
    id: "scene-experience",
    eyebrow: "Imersif · Signature",
    name: "Scene Experience",
    price: "Rp 85.000",
    priceNote: "Per undangan · sekali bayar",
    summary:
      "Cerita layar penuh antar-adegan dengan Watercolor Voyage — amplop bersegel lilin interaktif, transisi awan, dan navigasi terarah.",
    experienceOption: "Scene Experience",
    featured: true,
    ctaLabel: "Pesan Scene Experience",
    highlights: [
      "11 scene imersif dengan ilustrasi Watercolor Voyage",
      "Animasi buka amplop segel lilin & transisi tirai awan",
      "Simpan ke Google Calendar & unduh file kalender .ics",
      "Lengkap dengan RSVP, carousel ucapan, galeri, musik & hadiah",
    ],
  },
  {
    id: "custom-theme",
    eyebrow: "Eksklusif",
    name: "Custom Theme",
    price: "Hubungi Kami",
    priceNote: "Penawaran khusus · konsultasi personal",
    summary:
      "Arahan visual khusus yang dirancang mengikuti palet warna, ornamen, dan alur cerita pernikahan Anda sendiri.",
    experienceOption: "Custom Theme",
    ctaLabel: "Diskusikan Tema Custom",
    highlights: [
      "Palet warna, pasangan tipografi & motif ornamen khusus",
      "Tersedia dalam format Scroll Landing maupun Scene Experience",
      "Konsultasi langsung dari pratinjau konsep hingga tautan terbit",
      "Termasuk tautan tamu personal, RSVP, galeri, musik & ucapan",
    ],
  },
];

export function getPricingTiers(locale: AppLocale): readonly PricingTier[] {
  return locale === "en" ? PRICING_TIERS_EN : PRICING_TIERS_ID;
}

export const PRICING_TIERS: readonly PricingTier[] = PRICING_TIERS_ID;
