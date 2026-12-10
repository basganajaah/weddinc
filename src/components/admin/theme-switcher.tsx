"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@teispace/next-themes";
import { useSyncExternalStore } from "react";
import { AdminSelect, type AdminSelectOption } from "./admin-select";

const subscribe = (onStoreChange: () => void) => {
  const timeout = window.setTimeout(onStoreChange, 0);
  return () => window.clearTimeout(timeout);
};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const themeOptions: readonly AdminSelectOption[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function ThemeSwitcher() {
  const { setTheme, theme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const selectedTheme = mounted && isTheme(theme) ? theme : "light";

  return (
    <AdminSelect
      compact
      disabled={!mounted}
      id="admin-theme-menu"
      label="Appearance"
      onValueChange={(value) => {
        if (value === "light" || value === "dark" || value === "system") {
          setTheme(value);
        }
      }}
      options={themeOptions}
      triggerLabel="Appearance"
      value={selectedTheme}
    />
  );
}

function isTheme(
  value: string | undefined,
): value is "light" | "dark" | "system" {
  return value === "light" || value === "dark" || value === "system";
}
