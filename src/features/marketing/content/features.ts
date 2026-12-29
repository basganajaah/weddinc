import type { AppLocale } from "@/lib/i18n/locale";

export type MarketingFeature = {
  iconKey: FeatureIconKey;
  title: string;
  description: string;
};

export type FeatureIconKey =
  | "couple"
  | "events"
  | "guest-links"
  | "rsvp"
  | "wishes"
  | "gallery"
  | "music"
  | "gift"
  | "language";

const FEATURES_EN: readonly MarketingFeature[] = [
  {
    iconKey: "couple",
    title: "Couple & family details",
    description:
      "Your names, your parents, short introductions and optional profile links for each of you.",
  },
  {
    iconKey: "events",
    title: "Events, venues & countdown",
    description:
      "List your ceremony, reception and more with times, venue details and map links — alongside a live countdown when enabled.",
  },
  {
    iconKey: "guest-links",
    title: "Personalized guest links",
    description:
      "Every guest can receive a personal link that greets them by name.",
  },
  {
    iconKey: "rsvp",
    title: "RSVP, simply answered",
    description:
      "Guests confirm attendance, add their attendee count and can update their reply through their personal link.",
  },
  {
    iconKey: "wishes",
    title: "Wishes with moderation",
    description:
      "Guests leave messages of blessing, and you approve which wishes appear on your invitation.",
  },
  {
    iconKey: "gallery",
    title: "Photo gallery",
    description:
      "Present your favourite photos in an elegant gallery built for mobile and desktop.",
  },
  {
    iconKey: "music",
    title: "Background music",
    description:
      "Set the mood with a background track, with space for the song title, artist and a short lyric excerpt.",
  },
  {
    iconKey: "gift",
    title: "Wedding gift details",
    description:
      "Share bank details in a design-led gift card with a tap-to-copy account number.",
  },
  {
    iconKey: "language",
    title: "English & Bahasa Indonesia",
    description:
      "Present your invitation in English or Bahasa Indonesia for every guest.",
  },
];

const FEATURES_ID: readonly MarketingFeature[] = [
  {
    iconKey: "couple",
    title: "Profil mempelai & keluarga",
    description:
      "Nama mempelai, nama orang tua, perkenalan singkat, serta tautan media sosial opsional untuk masing-masing.",
  },
  {
    iconKey: "events",
    title: "Rangkaian acara, lokasi & hitung mundur",
    description:
      "Tampilkan akad, resepsi, dan acara lain lengkap dengan waktu, lokasi, tautan peta, serta hitung mundur otomatis.",
  },
  {
    iconKey: "guest-links",
    title: "Tautan tamu personal",
    description:
      "Setiap tamu dapat menerima tautan khusus yang menyapa mereka langsung dengan namanya.",
  },
  {
    iconKey: "rsvp",
    title: "Konfirmasi kehadiran (RSVP)",
    description:
      "Tamu mengonfirmasi kehadiran, mengisi jumlah tamu, dan dapat memperbarui jawabannya melalui tautan personal.",
  },
  {
    iconKey: "wishes",
    title: "Ucapan & doa dengan moderasi",
    description:
      "Tamu dapat mengirim doa restu, dan Anda menentukan ucapan mana saja yang tampil di undangan.",
  },
  {
    iconKey: "gallery",
    title: "Galeri foto",
    description:
      "Tampilkan momen terbaik Anda dalam galeri foto yang tertata rapi untuk tampilan ponsel maupun desktop.",
  },
  {
    iconKey: "music",
    title: "Musik latar",
    description:
      "Hidupkan suasana undangan dengan lagu pilihan, lengkap dengan judul lagu, penyanyi, dan potongan lirik.",
  },
  {
    iconKey: "gift",
    title: "Informasi hadiah pernikahan",
    description:
      "Bagikan detail rekening dalam kartu hadiah elegan dengan tombol salin nomor rekening sekali ketuk.",
  },
  {
    iconKey: "language",
    title: "Bahasa Indonesia & Inggris",
    description:
      "Sajikan undangan Anda dalam Bahasa Indonesia maupun Bahasa Inggris sesuai kebutuhan tamu.",
  },
];

export function getMarketingFeatures(
  locale: AppLocale,
): readonly MarketingFeature[] {
  return locale === "en" ? FEATURES_EN : FEATURES_ID;
}

export const marketingFeatures: readonly MarketingFeature[] = FEATURES_ID;
