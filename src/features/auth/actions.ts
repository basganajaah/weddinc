"use server";

import { createClient } from "@/lib/supabase/server";
import { getAdminAccess } from "./authorization";
import type { AuthActionState } from "./types";

const invalidCredentialsMessage = "Invalid email or password.";
const networkErrorMessage =
  "Unable to connect to the server. Please check your internet connection.";
const unexpectedErrorMessage = "Something went wrong. Please try again.";

function getSignInErrorMessage(error: {
  code?: string;
  name?: string;
  status?: number;
}) {
  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return networkErrorMessage;
  }

  if (error.status === 429) {
    return "Too many sign-in attempts. Please try again later.";
  }

  if (
    error.status === 400 ||
    error.status === 401 ||
    error.code === "invalid_credentials"
  ) {
    return invalidCredentialsMessage;
  }

  return unexpectedErrorMessage;
}

function isNetworkFailure(error: unknown) {
  return (
    error instanceof TypeError ||
    (error instanceof Error && error.name === "AuthRetryableFetchError")
  );
}

export async function loginAction(
  previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  void previousState;

  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");

  if (
    typeof emailValue !== "string" ||
    typeof passwordValue !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue.trim()) ||
    passwordValue.length === 0
  ) {
    return {
      status: "error",
      message: invalidCredentialsMessage,
    };
  }

  const supabase = await createClient();
  let signInResult;

  try {
    signInResult = await supabase.auth.signInWithPassword({
      email: emailValue.trim(),
      password: passwordValue,
    });
  } catch (error) {
    if (isNetworkFailure(error)) {
      return { status: "error", message: networkErrorMessage };
    }

    console.error("Supabase sign-in request failed");
    return { status: "error", message: unexpectedErrorMessage };
  }

  const { data, error } = signInResult;

  if (error || !data.user) {
    return {
      status: "error",
      message: error ? getSignInErrorMessage(error) : unexpectedErrorMessage,
    };
  }

  const access = await getAdminAccess(supabase);

  if (access.status === "admin") {
    return {
      status: "success",
      message: "Sign-in successful. Redirecting to the dashboard.",
    };
  }

  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });

  if (signOutError) {
    console.error(
      "Could not clear a rejected sign-in session",
      signOutError.code,
    );
  }

  if (access.status === "error") {
    return {
      status: "error",
      message: unexpectedErrorMessage,
    };
  }

  return { status: "error", message: invalidCredentialsMessage };
}

export async function logoutAction(
  previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  void previousState;
  void formData;

  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    console.error("Supabase sign-out failed", error.code);
    return {
      status: "error",
      message: "Unable to sign out. Please try again.",
    };
  }

  return {
    status: "success",
    message: "Signed out. Redirecting to the login page.",
  };
}
