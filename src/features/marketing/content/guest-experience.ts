export type GuestExperienceStepKind =
  | "opening"
  | "couple"
  | "events"
  | "rsvp"
  | "gallery-wishes"
  | "closing";

export type GuestExperienceStep = {
  number: string;
  kind: GuestExperienceStepKind;
  title: string;
  description: string;
};

export const guestExperienceSteps: readonly GuestExperienceStep[] = [
  {
    number: "01",
    kind: "opening",
    title: "Invitation opening",
    description:
      "Every theme has its own opening moment. Watercolor Voyage releases a wax-sealed envelope, while the scroll-based themes open behind a signature curtain.",
  },
  {
    number: "02",
    kind: "couple",
    title: "Couple introduction",
    description:
      "Your names, parents and a few personal words introduce you both. Watercolor Voyage also adds couple portraits.",
  },
  {
    number: "03",
    kind: "events",
    title: "Event details",
    description:
      "Date, time, venue and map links keep everything clear, with a live countdown when enabled. Watercolor Voyage adds calendar buttons too.",
  },
  {
    number: "04",
    kind: "rsvp",
    title: "RSVP",
    description:
      "Each guest replies through their personal link — attending, not attending or still unsure — with an attendee count saved with the response.",
  },
  {
    number: "05",
    kind: "gallery-wishes",
    title: "Gallery & wishes",
    description:
      "A gallery of your photos and a collection of approved wishes give guests a reason to linger a little longer.",
  },
  {
    number: "06",
    kind: "closing",
    title: "Closing experience",
    description:
      "A closing message signs off the invitation with warmth — the final chapter of the experience.",
  },
];
