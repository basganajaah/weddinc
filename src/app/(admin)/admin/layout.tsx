import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ThemeSwitcher } from "@/components/admin/theme-switcher";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { requireAdmin } from "@/features/auth/authorization";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-page">
          <Link
            aria-label="Weddinc admin home"
            className="flex min-h-11 items-center gap-2 rounded-control font-semibold tracking-tight text-foreground"
            href="/admin"
          >
            <Image
              alt=""
              aria-hidden="true"
              className="dark:brightness-0 dark:invert"
              height={36}
              priority
              src="/weddinc-mark.svg"
              width={36}
            />
            <span className="text-lg">Weddinc</span>
          </Link>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            <ThemeSwitcher />
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-page py-section">
        {children}
      </main>
    </div>
  );
}
