import type { AppLocale } from "@/lib/i18n/locale";

export type FaqItem = {
  question: string;
  answer: string;
};

const FAQ_EN: readonly FaqItem[] = [
  {
    question: "What is Weddinc?",
    answer:
      "Weddinc is a digital wedding invitation service. Each couple receives an elegant invitation with its own link, ready to share with guests in any browser.",
  },
  {
    question: "How do we arrange an invitation?",
    answer:
      "Invitations are arranged personally. Start by exploring the themes, then share your chosen style and wedding details with us — we will guide you through preparing, previewing and publishing it.",
  },
  {
    question: "Do our guests need an account or an app?",
    answer:
      "No. Guests simply open the link. Each guest can also receive a personal link that greets them by name.",
  },
  {
    question: "Can guests RSVP?",
    answer:
      "Yes. Through their personal link, guests can say whether they are attending, not attending or still unsure, add an attendee count, and update their reply later.",
  },
  {
    question: "Can we choose which sections appear?",
    answer:
      "Yes. The countdown, gallery, RSVP, wishes and gift information can each be switched on or off for an invitation.",
  },
  {
    question: "Do wishes appear straight away?",
    answer:
      "No. New wishes are held for review, and only approved wishes are shown on the invitation.",
  },
  {
    question: "Which themes can we choose from?",
    answer:
      "Five scroll-based themes — Modern Minimal, Classic Elegance, Botanical Romance, Terracotta Sunset and Midnight Romance — plus Watercolor Voyage, a signature scene-based theme. Each invitation uses one theme.",
  },
  {
    question: "Can guests add the wedding to their calendar?",
    answer:
      "In Watercolor Voyage, each event includes an Add to Google Calendar link and a downloadable calendar file.",
  },
  {
    question: "Which languages are supported?",
    answer:
      "Invitations can be published in English or Bahasa Indonesia.",
  },
];

const FAQ_ID: readonly FaqItem[] = [
  {
    question: "Apa itu Weddinc?",
    answer:
      "Weddinc adalah layanan undangan pernikahan digital. Setiap pasangan mendapatkan undangan elegan dengan tautan khusus yang siap dibuka di browser apa saja.",
  },
  {
    question: "Bagaimana cara memesan undangan?",
    answer:
      "Pemesanan dilakukan secara personal melalui WhatsApp. Pilih tema yang Anda suka, kirim detail acara, lalu kami bantu menyiapkan, mempratinjau, dan menerbitkan undangan Anda.",
  },
  {
    question: "Apakah tamu perlu membuat akun atau mengunduh aplikasi?",
    answer:
      "Tidak perlu. Tamu cukup membuka tautan di browser. Setiap tamu juga bisa mendapatkan tautan personal yang langsung menyapa nama mereka.",
  },
  {
    question: "Apakah tamu bisa mengisi RSVP?",
    answer:
      "Ya. Melalui tautan personalnya, tamu dapat mengonfirmasi hadir, berhalangan hadir, atau masih ragu, mengisi jumlah tamu, dan memperbarui jawabannya kapan saja.",
  },
  {
    question: "Apakah kami bisa memilih bagian mana saja yang ditampilkan?",
    answer:
      "Ya. Hitung mundur, galeri foto, RSVP, ucapan, dan informasi hadiah masing-masing dapat diaktifkan atau dinonaktifkan sesuai kebutuhan.",
  },
  {
    question: "Apakah ucapan tamu langsung tampil di undangan?",
    answer:
      "Tidak. Setiap ucapan baru masuk ke daftar moderasi terlebih dahulu, sehingga hanya ucapan yang disetujui yang tampil di halaman undangan.",
  },
  {
    question: "Tema apa saja yang tersedia?",
    answer:
      "Tersedia lima tema Scroll Landing — Modern Minimal, Classic Elegance, Botanical Romance, Terracotta Sunset, dan Midnight Romance — serta satu tema Scene Experience yaitu Watercolor Voyage.",
  },
  {
    question: "Apakah tamu bisa menyimpan jadwal acara ke kalender?",
    answer:
      "Pada tema Watercolor Voyage, setiap acara sudah dilengkapi tombol Simpan ke Google Calendar dan unduh file kalender (.ics).",
  },
  {
    question: "Bahasa apa saja yang didukung?",
    answer:
      "Undangan dapat diterbitkan dalam Bahasa Indonesia maupun Bahasa Inggris.",
  },
];

export function getFaqItems(locale: AppLocale): readonly FaqItem[] {
  return locale === "en" ? FAQ_EN : FAQ_ID;
}

export const faqItems: readonly FaqItem[] = FAQ_ID;
