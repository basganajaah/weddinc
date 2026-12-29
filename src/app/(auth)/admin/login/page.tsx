import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LoginForm } from "@/features/auth/components/login-form";
import { getAdminAccess } from "@/features/auth/authorization";
import { ThemeSwitcher } from "@/components/admin/theme-switcher";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { getServerLocale } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminLoginPage() {
  const [access, locale] = await Promise.all([
    getAdminAccess(),
    getServerLocale(),
  ]);

  if (access.status === "admin") {
    redirect("/admin");
  }

  if (access.status === "error") {
    throw new Error("Unable to verify administrator access.");
  }

  const t = getAdminTranslations(locale);

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-background px-page py-section">
      <div className="absolute right-page top-page flex items-center gap-2">
        <LanguageSwitcher variant="admin" />
        <ThemeSwitcher />
      </div>
      <section
        aria-labelledby="login-title"
        className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-panel sm:p-8"
      >
        <div className="mb-8 space-y-2">
          <Image
            alt="Weddinc"
            className="h-12 w-auto dark:brightness-0 dark:invert"
            height={60}
            priority
            src="/weddinc-logo.svg"
            width={280}
          />
          <h1
            className="text-2xl font-semibold tracking-tight text-foreground"
            id="login-title"
          >
            {t.login.title}
          </h1>
          <p className="text-sm text-muted-foreground">{t.login.subtitle}</p>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
