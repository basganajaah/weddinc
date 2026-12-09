import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/features/auth/authorization";
import { InvitationForm } from "@/features/invitations/components/invitation-form";
import { createInvitationAction } from "@/features/invitations/actions";
import { listInvitationThemeOptions } from "@/features/themes/services/themes";

export default async function NewInvitationPage() {
  const { supabase } = await requireAdmin();
  const themeResult = await listInvitationThemeOptions(supabase, null);

  return (
    <section aria-labelledby="new-invitation-title" className="space-y-6">
      <Link
        className="inline-flex min-h-10 items-center gap-2 rounded-control text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        href="/admin"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to invitations
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground">
          Invitation management
        </p>
        <h1
          className="text-3xl font-semibold tracking-tight"
          id="new-invitation-title"
        >
          Create invitation
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          New invitations start as drafts. Couple details can be added later.
        </p>
      </header>

      <InvitationForm
        action={createInvitationAction}
        mode="create"
        themeLoadError={themeResult.status === "error"}
        themes={themeResult.status === "success" ? themeResult.themes : []}
      />
    </section>
  );
}
