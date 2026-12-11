import "server-only";

import type { createClient } from "@/lib/supabase/server";
import { checkActiveThemesManifestConsistency } from "../manifests";
import { themeRecordSchema } from "../schemas/theme-schema";
import type { ActiveThemeCheck, ThemeOptionsResult } from "../types";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const themeColumns =
  "id, name, slug, description, thumbnail_path, configuration, is_active";

export async function listInvitationThemeOptions(
  supabase: SupabaseServerClient,
  selectedThemeId: string | null,
): Promise<ThemeOptionsResult> {
  const { data, error } = await supabase
    .from("themes")
    .select(themeColumns)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Active theme list query failed", error.code);
    return { status: "error" };
  }

  const parsedThemes = themeRecordSchema.array().safeParse(data ?? []);

  if (!parsedThemes.success) {
    console.error("Active theme list validation failed");
    return { status: "error" };
  }

  const themes = parsedThemes.data;
  const consistency = checkActiveThemesManifestConsistency(themes);

  if (!consistency.isConsistent) {
    console.warn(
      "Active database theme(s) missing source manifest:",
      consistency.missingManifestSlugs.join(", "),
    );
  }

  if (selectedThemeId && !themes.some((theme) => theme.id === selectedThemeId)) {
    const { data: selectedTheme, error: selectedThemeError } = await supabase
      .from("themes")
      .select(themeColumns)
      .eq("id", selectedThemeId)
      .maybeSingle();

    if (selectedThemeError) {
      console.error("Selected theme lookup failed", selectedThemeError.code);
      return { status: "error" };
    }

    if (selectedTheme) {
      const parsedSelectedTheme = themeRecordSchema.safeParse(selectedTheme);

      if (!parsedSelectedTheme.success) {
        console.error("Selected theme validation failed");
        return { status: "error" };
      }

      themes.push(parsedSelectedTheme.data);
      themes.sort((left, right) => left.name.localeCompare(right.name));
    }
  }

  return { status: "success", themes };
}

export async function checkActiveTheme(
  supabase: SupabaseServerClient,
  themeId: string,
): Promise<ActiveThemeCheck> {
  const { data, error } = await supabase
    .from("themes")
    .select(themeColumns)
    .eq("id", themeId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("Theme availability check failed", error.code);
    return { status: "error" };
  }

  if (!data) {
    return { status: "unavailable" };
  }

  if (!themeRecordSchema.safeParse(data).success) {
    console.error("Active theme validation failed");
    return { status: "error" };
  }

  return { status: "active" };
}
