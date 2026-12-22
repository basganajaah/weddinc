export type FaqItem = {
  question: string;
  answer: string;
};

export const faqItems: readonly FaqItem[] = [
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
      "Three free scroll-based themes — Modern Minimal, Classic Elegance and Botanical Romance — and Watercolor Voyage, a custom scene-based theme. Each invitation uses one theme.",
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
