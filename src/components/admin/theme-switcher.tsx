"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@teispace/next-themes";
import { useSyncExternalStore } from "react";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { useAppLocale } from "@/lib/i18n/locale-provider";
import { AdminSelect, type AdminSelectOption } from "./admin-select";

const subscribe = (onStoreChange: () => void) => {
  const timeout = window.setTimeout(onStoreChange, 0);
  return () => window.clearTimeout(timeout);
};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeSwitcher() {
  const { locale } = useAppLocale();
  const t = getAdminTranslations(locale);
  const { setTheme, theme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const selectedTheme = mounted && isTheme(theme) ? theme : "light";

  const themeOptions: readonly AdminSelectOption[] = [
    { value: "light", label: t.header.themeLight, Icon: Sun },
    { value: "dark", label: t.header.themeDark, Icon: Moon },
    { value: "system", label: t.header.themeSystem, Icon: Monitor },
  ];

  return (
    <AdminSelect
      compact
      disabled={!mounted}
      id="admin-theme-menu"
      label={t.header.appearance}
      onValueChange={(value) => {
        if (value === "light" || value === "dark" || value === "system") {
          setTheme(value);
        }
      }}
      options={themeOptions}
      triggerLabel={t.header.appearance}
      value={selectedTheme}
    />
  );
}

function isTheme(
  value: string | undefined,
): value is "light" | "dark" | "system" {
  return value === "light" || value === "dark" || value === "system";
}
