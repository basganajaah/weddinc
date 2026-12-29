"use client";

import { useAppLocale } from "@/lib/i18n/locale-provider";
import type { AppLocale } from "@/lib/i18n/locale";

type LanguageSwitcherProps = {
  variant?: "marketing" | "admin";
  className?: string;
};

const OPTIONS: readonly { value: AppLocale; label: string; title: string }[] = [
  { value: "id", label: "ID", title: "Bahasa Indonesia" },
  { value: "en", label: "EN", title: "English" },
];

export function LanguageSwitcher({
  variant = "admin",
  className = "",
}: LanguageSwitcherProps) {
  const { locale, isPending, setLocale } = useAppLocale();

  if (variant === "marketing") {
    return (
      <div
        aria-label={locale === "id" ? "Pilih bahasa" : "Choose language"}
        className={`mk-lang-switch ${className}`.trim()}
        role="group"
      >
        {OPTIONS.map((option) => {
          const active = locale === option.value;
          return (
            <button
              aria-label={option.title}
              aria-pressed={active}
              className={`mk-lang-btn${active ? " is-active" : ""}`}
              disabled={isPending}
              key={option.value}
              onClick={() => setLocale(option.value)}
              title={option.title}
              type="button"
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      aria-label={locale === "id" ? "Pilih bahasa" : "Choose language"}
      className={`inline-flex items-center rounded-control border border-border bg-surface-muted/70 p-0.5 ${className}`.trim()}
      role="group"
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value;
        return (
          <button
            aria-label={option.title}
            aria-pressed={active}
            className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded-[calc(var(--radius-control-value)-2px)] px-2 text-xs font-semibold tracking-wide transition ${
              active
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            disabled={isPending}
            key={option.value}
            onClick={() => setLocale(option.value)}
            title={option.title}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
