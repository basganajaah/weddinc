import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/login-form";
import { getAdminAccess } from "@/features/auth/authorization";
import { ThemeSwitcher } from "@/components/admin/theme-switcher";

export const metadata: Metadata = {
  title: "Admin sign in",
};

export default async function AdminLoginPage() {
  const access = await getAdminAccess();

  if (access.status === "admin") {
    redirect("/admin");
  }

  if (access.status === "error") {
    throw new Error("Unable to verify administrator access.");
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-background px-page py-section">
      <div className="absolute right-page top-page">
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
            Admin sign in
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to your Weddinc workspace to continue.
          </p>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
