import type { AppLocale } from "@/lib/i18n/locale";

export type HowItWorksStep = {
  number: string;
  title: string;
  description: string;
};

const STEPS_EN: readonly HowItWorksStep[] = [
  {
    number: "01",
    title: "Choose a theme",
    description:
      "Browse the collection and choose the feeling that fits you — one of the scroll-based themes or the immersive Watercolor Voyage.",
  },
  {
    number: "02",
    title: "Share your details",
    description:
      "Send us your names, events, guests, photos, music and gift details. We shape them into your chosen theme inside Weddinc and prepare a preview for you.",
  },
  {
    number: "03",
    title: "Preview, publish & share",
    description:
      "Once you are happy with the preview, your invitation is published. Share the public link and each guest's personal link, then review the RSVPs and wishes as they arrive.",
  },
];

const STEPS_ID: readonly HowItWorksStep[] = [
  {
    number: "01",
    title: "Pilih tema",
    description:
      "Jelajahi koleksi tema dan pilih nuansa yang paling sesuai — lima tema berbasis scroll atau pengalaman imersif Watercolor Voyage.",
  },
  {
    number: "02",
    title: "Kirim detail acara",
    description:
      "Kirimkan nama mempelai, jadwal acara, daftar tamu, foto, musik, dan detail hadiah. Kami susun rapi ke dalam tema pilihan Anda dan siapkan pratinjaunya.",
  },
  {
    number: "03",
    title: "Pratinjau, terbitkan & bagikan",
    description:
      "Setelah pratinjau sesuai harapan, undangan langsung diterbitkan. Bagikan tautan publik maupun tautan personal setiap tamu, lalu pantau RSVP dan ucapan yang masuk.",
  },
];

export function getHowItWorksSteps(
  locale: AppLocale,
): readonly HowItWorksStep[] {
  return locale === "en" ? STEPS_EN : STEPS_ID;
}

export const howItWorksSteps: readonly HowItWorksStep[] = STEPS_ID;
