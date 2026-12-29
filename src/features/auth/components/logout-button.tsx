"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { useAppLocale } from "@/lib/i18n/locale-provider";
import { logoutAction } from "../actions";
import type { AuthActionState } from "../types";

const initialState: AuthActionState = {
  status: "idle",
  message: null,
};

export function LogoutButton() {
  const { locale } = useAppLocale();
  const t = getAdminTranslations(locale);
  const [state, formAction, isPending] = useActionState(
    logoutAction,
    initialState,
  );
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") {
      router.replace("/admin/login");
    }
  }, [router, state.status]);

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <button
          className="min-h-11 shrink-0 whitespace-nowrap rounded-control border border-border bg-red-500/60 px-3 text-sm font-medium text-foreground transition-colors hover:bg-red-500/80 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending || state.status === "success"}
          type="submit"
        >
          {isPending ? t.header.signingOut : t.header.signOut}
        </button>
      </form>
      {state.message && state.status !== "idle" && (
        <p
          aria-live={state.status === "error" ? "assertive" : "polite"}
          className={
            state.status === "error"
              ? "text-right text-xs text-destructive"
              : "text-right text-xs text-muted-foreground"
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
