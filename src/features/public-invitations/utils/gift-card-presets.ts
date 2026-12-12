import {
  GIFT_CARD_PRESETS,
  type GiftCardPreset,
} from "@/features/invitations/schemas/settings-schema";

export const DEFAULT_GIFT_CARD_PRESET: GiftCardPreset = "blue";

export type GiftCardPresetMeta = {
  value: GiftCardPreset;
  label: string;
  tone: "dark" | "light";
  swatch: string;
};

export const GIFT_CARD_PRESET_METADATA: Readonly<
  Record<GiftCardPreset, GiftCardPresetMeta>
> = {
  blue: {
    value: "blue",
    label: "Blue Gradient",
    tone: "dark",
    swatch: "linear-gradient(135deg, #274c77 0%, #3d6b99 55%, #6096ba 100%)",
  },
  black: {
    value: "black",
    label: "Black Gradient",
    tone: "dark",
    swatch: "linear-gradient(135deg, #1b2024 0%, #2d353c 55%, #465058 100%)",
  },
  green: {
    value: "green",
    label: "Green Gradient",
    tone: "dark",
    swatch: "linear-gradient(135deg, #234737 0%, #386953 55%, #5b8e76 100%)",
  },
  yellow: {
    value: "yellow",
    label: "Yellow Gradient",
    tone: "light",
    swatch: "linear-gradient(135deg, #e7d29d 0%, #f3e4be 55%, #d6b672 100%)",
  },
  gray: {
    value: "gray",
    label: "Gray Gradient",
    tone: "dark",
    swatch: "linear-gradient(135deg, #4b545d 0%, #68737d 55%, #8c96a0 100%)",
  },
};

export const GIFT_CARD_PRESET_OPTIONS: ReadonlyArray<GiftCardPresetMeta> =
  GIFT_CARD_PRESETS.map((preset) => GIFT_CARD_PRESET_METADATA[preset]);

export function resolveGiftCardPreset(value: unknown): GiftCardPreset {
  if (
    typeof value === "string" &&
    (GIFT_CARD_PRESETS as readonly string[]).includes(value)
  ) {
    return value as GiftCardPreset;
  }

  return DEFAULT_GIFT_CARD_PRESET;
}
