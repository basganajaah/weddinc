import { themeManifestSchema } from "../schemas/theme-schema";
import type {
  ThemeManifest,
  ThemeManifestConsistencyResult,
  ThemeRecord,
} from "../types";
import { watercolorVoyageManifest } from "./custom/watercolor-voyage";
import { botanicalRomanceManifest } from "./free/botanical-romance";
import { classicEleganceManifest } from "./free/classic-elegance";
import { midnightRomanceManifest } from "./free/midnight-romance";
import { modernMinimalManifest } from "./free/modern-minimal";
import { terracottaSunsetManifest } from "./free/terracotta-sunset";

const registeredManifests: readonly ThemeManifest[] = [
  modernMinimalManifest,
  classicEleganceManifest,
  botanicalRomanceManifest,
  terracottaSunsetManifest,
  midnightRomanceManifest,
  watercolorVoyageManifest,
];

function buildThemeManifestRegistry(
  manifests: readonly ThemeManifest[],
): Readonly<Record<string, ThemeManifest>> {
  const registry: Record<string, ThemeManifest> = Object.create(null);

  for (const manifest of manifests) {
    const validated = themeManifestSchema.parse(manifest);

    if (Object.hasOwn(registry, validated.slug)) {
      throw new Error(`Duplicate theme manifest slug: "${validated.slug}"`);
    }

    registry[validated.slug] = Object.freeze(validated);
  }

  return Object.freeze(registry);
}

export const themeManifestRegistry: Readonly<Record<string, ThemeManifest>> =
  buildThemeManifestRegistry(registeredManifests);

export function getThemeManifest(
  slug: string | null | undefined,
): ThemeManifest | null {
  if (!slug) {
    return null;
  }

  return Object.hasOwn(themeManifestRegistry, slug)
    ? themeManifestRegistry[slug]
    : null;
}

export function listThemeManifests(): readonly ThemeManifest[] {
  return Object.values(themeManifestRegistry);
}

export function checkActiveThemesManifestConsistency(
  themes: ReadonlyArray<Pick<ThemeRecord, "slug" | "is_active">>,
): ThemeManifestConsistencyResult {
  const missingManifestSlugs: string[] = [];

  for (const theme of themes) {
    if (!theme.is_active) {
      continue;
    }

    if (!getThemeManifest(theme.slug)) {
      missingManifestSlugs.push(theme.slug);
    }
  }

  return {
    isConsistent: missingManifestSlugs.length === 0,
    missingManifestSlugs,
  };
}
