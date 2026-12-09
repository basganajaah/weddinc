import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    const missingVariables: string[] = [];

    if (!url) {
      missingVariables.push("NEXT_PUBLIC_SUPABASE_URL");
    }

    if (!serviceRoleKey) {
      missingVariables.push("SUPABASE_SERVICE_ROLE_KEY");
    }

    throw new Error(
      `Missing Supabase admin environment variable(s): ${missingVariables.join(
        ", ",
      )}. Set them in .env.local and restart the Next.js server.`,
    );
  }

  return createClient(url, serviceRoleKey);
}