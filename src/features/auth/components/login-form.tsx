"use client";

import { useActionState, useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminFormField } from "@/components/admin/admin-form-field";
import { getAdminTranslations } from "@/features/admin/i18n/admin-translations";
import { useAppLocale } from "@/lib/i18n/locale-provider";
import { loginAction } from "../actions";
import type { AuthActionState } from "../types";

const initialState: AuthActionState = {
  status: "idle",
  message: null,
};

export function LoginForm() {
  const { locale } = useAppLocale();
  const t = getAdminTranslations(locale);
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [serverErrorDismissed, setServerErrorDismissed] = useState(false);

  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const emailError = emailTouched
    ? !email.trim()
      ? t.login.emailRequired
      : !emailIsValid
        ? t.login.emailInvalid
        : null
    : null;

  const passwordError =
    passwordTouched && password.length === 0 ? t.login.passwordRequired : null;

  const showServerError =
    state.status === "error" &&
    state.message &&
    !isPending &&
    !serverErrorDismissed;

  useEffect(() => {
    if (state.status === "success") {
      router.replace("/admin");
    }
  }, [router, state.status]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    setEmailTouched(true);
    setPasswordTouched(true);

    if (!emailIsValid || password.length === 0) {
      event.preventDefault();
      setServerErrorDismissed(true);
      return;
    }

    setServerErrorDismissed(false);
  }

  return (
    <form
      action={formAction}
      className="space-y-5"
      noValidate
      onSubmit={handleSubmit}
    >
      {showServerError && (
        <p
          aria-live="assertive"
          className="rounded-control border border-destructive/30 bg-surface-muted px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {state.message}
        </p>
      )}

      {state.status === "success" && state.message && (
        <p
          aria-live="polite"
          className="rounded-control border border-border bg-surface-muted px-4 py-3 text-sm text-foreground"
          role="status"
        >
          {state.message}
        </p>
      )}

      <AdminFormField
        error={emailError ?? undefined}
        id="email"
        label={t.login.emailLabel}
        required
      >
        <input
          aria-describedby={emailError ? "email-error" : undefined}
          aria-invalid={Boolean(emailError)}
          autoComplete="email"
          className="admin-control"
          disabled={isPending || state.status === "success"}
          id="email"
          maxLength={254}
          name="email"
          onBlur={() => setEmailTouched(true)}
          onChange={(event) => {
            setEmail(event.currentTarget.value);
            setServerErrorDismissed(true);
          }}
          placeholder="admin@example.com"
          type="email"
          value={email}
          required
        />
      </AdminFormField>
      <AdminFormField
        error={passwordError ?? undefined}
        id="password"
        label={t.login.passwordLabel}
        required
      >
        <div className="relative">
          <input
            aria-describedby={passwordError ? "password-error" : undefined}
            aria-invalid={Boolean(passwordError)}
            autoComplete="current-password"
            className="admin-control pr-12"
            disabled={isPending || state.status === "success"}
            id="password"
            maxLength={1024}
            name="password"
            onBlur={() => setPasswordTouched(true)}
            onChange={(event) => {
              setPassword(event.currentTarget.value);
              setServerErrorDismissed(true);
            }}
            value={password}
            type={passwordVisible ? "text" : "password"}
            required
          />

          <button
            aria-label={
              passwordVisible ? t.login.hidePassword : t.login.showPassword
            }
            aria-pressed={passwordVisible}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-interactive-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending || state.status === "success"}
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            {passwordVisible ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </AdminFormField>

      <button
        className="min-h-11 w-full rounded-control bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={
          isPending ||
          state.status === "success" ||
          email.trim().length === 0 ||
          password.length === 0
        }
        type="submit"
      >
        {isPending ? t.login.signingIn : t.login.signIn}
      </button>
    </form>
  );
}
