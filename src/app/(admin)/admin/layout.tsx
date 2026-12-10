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
      <header className="sticky top-0 z-50 border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl flex-nowrap items-center justify-between gap-2 px-page">
          <Link
            aria-label="Weddinc admin home"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-control font-semibold tracking-tight text-foreground"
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

          <div className="ml-auto flex shrink-0 items-center gap-2">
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
