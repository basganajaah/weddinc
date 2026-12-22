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

export const marketingFeatures: readonly MarketingFeature[] = [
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
      "List your ceremony, reception and more with times, venue details and map links — alongside a live countdown. Watercolor Voyage also adds calendar buttons.",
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
