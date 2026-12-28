# Weddinc — Live Demo Invitation Seed Runbook

`scripts/seed-demo-invitation.mjs` populates **one complete fictional wedding invitation** (`demo-watercolor-voyage`, UUID `d0000000-0000-4000-8000-000000000001`) using the released `watercolor-voyage` Scene Engine theme.

The exact same script and fictional dataset work identically for **local Supabase** and **Supabase Cloud** without touching real customer records or adding demo rows to schema migrations.

## What Gets Seeded

- **Invitation:** `slug = "demo-watercolor-voyage"`, `status = "published"`, theme `watercolor-voyage`
- **Couple & Parents:** Raka Pratama (son of Hendra Pratama & Ratna Wijaya) & Nadira Kusuma (daughter of Darmawan Kusuma & Siti Rahmawati), with couple profile portraits uploaded to `invitation-media`
- **Events (2):** Wedding Ceremony (`09:00–11:00 WIB`) & Wedding Reception (`16:00–20:00 WIB`) on `2027-09-18`
- **Gallery (3):** Fictional WebP images uploaded to `invitation-media`
- **Audio & Music:** Playable ambient `.wav` file uploaded to `invitation-audio` with title (`Still Waters`), artist (`Weddinc Chamber Ensemble`), and lyric excerpt
- **Wedding Gift:** Bank Mandiri (`Raka Pratama`, `1200099887766`, `card_preset: "blue"`)
- **Demo Guest & RSVP:** Alya Permata (`attending`, `guest_count: 2`)
- **Approved Wishes (3):** Fictional messages (`<= 100` chars)

## Safety Guarantees

- Idempotent: safe to re-run at any time without duplicating records.
- Scoped strictly to `d0000000-0000-4000-8000-000000000001` / `demo-watercolor-voyage`; never modifies or deletes customer invitations.
- Refuses to target a remote host when `--target=local` is passed.
- Refuses to target Supabase Cloud unless `--target=cloud --confirm-cloud-demo-seed` is passed explicitly.
- Never prints credentials or service-role keys.

## 1. Local Supabase

Prerequisites:
- Local Docker Supabase is running (`supabase_db_weddinc` healthy) and all Phase 1 migrations are applied.
- `.env.local` contains `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321` and `SUPABASE_SERVICE_ROLE_KEY`.

Run:

```powershell
node scripts/seed-demo-invitation.mjs --target=local
```

Verify locally:
- Public demo: `http://localhost:3000/invitation/demo-watercolor-voyage`
- Admin Preview: `/admin/invitations/d0000000-0000-4000-8000-000000000001/preview`

## 2. Supabase Cloud (Manual Owner Execution)

Prerequisites:
- All Phase 1 migrations are applied to Supabase Cloud (`watercolor-voyage` active in `public.themes`).
- Obtain the production `SUPABASE_URL` (`https://<project-ref>.supabase.co`) and `SUPABASE_SERVICE_ROLE_KEY` from Supabase Dashboard → Project Settings → API (never commit or log these values).

Run in PowerShell (session-scoped env vars):

```powershell
$env:SUPABASE_URL = "https://wpizibsxtdvfsyohyxts.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "<paste-production-service-role-key>"
node scripts/seed-demo-invitation.mjs --target=cloud --confirm-cloud-demo-seed
Remove-Item Env:SUPABASE_URL, Env:SUPABASE_SERVICE_ROLE_KEY
```

Verify on production:
- `https://weddinc.vercel.app/invitation/demo-watercolor-voyage`
