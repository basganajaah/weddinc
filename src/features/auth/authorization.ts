import "server-only";

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

type AdminAccess =
  | { status: "unauthenticated"; supabase: SupabaseServerClient }
  | { status: "forbidden"; supabase: SupabaseServerClient }
  | { status: "admin"; supabase: SupabaseServerClient; userId: string }
  | { status: "error"; supabase: SupabaseServerClient };

export async function getAdminAccess(
  existingClient?: SupabaseServerClient,
): Promise<AdminAccess> {
  const supabase = existingClient ?? (await createClient());
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    if ([400, 401, 403].includes(error.status ?? 0)) {
      return { status: "unauthenticated", supabase };
    }

    console.error("Supabase session verification failed", {
      status: error.status,
      message: error.message,
      name: error.name,
      code: error.code,
    });

    return { status: "error", supabase };
  }

  const userId = data?.claims.sub;

  if (typeof userId !== "string" || userId.length === 0) {
    return { status: "unauthenticated", supabase };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("Admin profile lookup failed", profileError.code);
    return { status: "error", supabase };
  }

  if (!profile) {
    return { status: "forbidden", supabase };
  }

  return { status: "admin", supabase, userId };
}

export async function requireAdmin() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (access.status === "forbidden") {
    notFound();
  }

  if (access.status === "error") {
    throw new Error("Unable to verify administrator access.");
  }

  return { supabase: access.supabase, userId: access.userId };
}
