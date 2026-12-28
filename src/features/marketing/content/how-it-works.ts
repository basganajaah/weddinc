export type HowItWorksStep = {
  number: string;
  title: string;
  description: string;
};

export const howItWorksSteps: readonly HowItWorksStep[] = [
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
