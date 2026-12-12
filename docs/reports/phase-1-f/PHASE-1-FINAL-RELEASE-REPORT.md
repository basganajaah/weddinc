# Phase 1 Finalization — Release Pending

**Date:** 2026-12-11  
**Project:** Weddinc — Theme Architecture & System Separation (Phase 1)  
**Overall Status:** **Phase 1 Finalization — Release Pending** (Not activated in local or production environments; critical licensing and remote database migration gates remain open.)

---

## 1. Implemented Phase 1 Scope

All planned Phase 1 engineering subphases (1.A through 1.F.6) have been implemented in the repository:

- **1.A — Documentation & Architecture Baseline:** Aligned `AGENTS.md`, `.github/copilot-instructions.md`, and `DATABASE.md` with the two-engine architecture and current stack.
- **1.B — Theme Identity & Manifest Contracts:** Added typed Zod manifest schemas, source-controlled manifest registry keyed by `themes.slug`, `resolveEngine(slug)`, and read-only Admin theme tier/engine badges.
- **1.C — Landing/Scene Engine Separation & Admin Preview:** Routed public, guest, and Admin Preview experiences through the `InvitationExperience` dispatcher; refined Admin Preview into Desktop split-screen and Mobile (`390×844`) iframe tabs.
- **1.D — Motion Registry, Scene Host & Navigation:** Implemented typed transition registry (`fade`, `wipe`, `cloud-curtain`), sequence runner, `SceneHost` with transition lock, click-gated Opening, responsive desktop vertical / mobile bottom navigation, modal dialog guard, and `prefers-reduced-motion` support.
- **1.E — Static Asset Architecture:** Established `public/themes/<theme-slug>/` conventions, typed asset manifest, and active/next-scene asset preloading.
- **1.F — Shared Data, Shared Sections, Watercolor Voyage & Account Card Parity:**
  - Added shared optional couple parent names, separate couple profile photos (`/api/admin/invitations/[id]/couple-photo`), music metadata + single shared audio controller, and 5 validated gift card color presets (`blue`, `black`, `green`, `yellow`, `gray`) shared across both Landing and Scene engines via `gift-card-presets.ts`.
  - Implemented all 10 Watercolor Voyage scenes (`cover`, `opening-prayer`, `couple`, `events`, `music`, `rsvp`, `gallery`, `wishes`, `gift`, `closing-prayer`), optimized all 19 raster assets to WebP (`1.04 MiB` total within `1.2 MB` budget), and refined the 4-phase physical envelope opening sequence.
  - Preserved all three existing free Landing Engine themes (`modern-minimal`, `classic-elegance`, `botanical-romance`) and the `show_rsvp` privacy guard.

---

## 2. Current Release & Activation State

| Dimension | Current State |
|---|---|
| **Watercolor Voyage manifest (`src/features/themes/manifests/custom/watercolor-voyage.ts`)** | `status: "stub"` (unchanged) |
| **Local database (`public.themes` in `supabase_db_wedding-invitation`)** | `watercolor-voyage` exists with `is_active = false`; 3 free themes remain `is_active = true` |
| **Remote / Production database (Supabase Cloud)** | **Untouched** (migrations deferred by owner) |
| **Admin theme selector availability** | Only the 3 free Landing Engine themes are active; Watercolor Voyage remains hidden from normal publishing |

---

## 3. Preview Harness Cleanup

The temporary development preview harness has been completely removed:

- **Deleted:**
  - `src/app/(public)/dev/watercolor-voyage-preview/page.tsx`
  - `src/app/(public)/dev/watercolor-voyage-preview/frame/page.tsx`
  - `src/app/(public)/dev/watercolor-voyage-preview/audio/route.ts`
  - `src/features/themes/custom/watercolor-voyage/__fixtures__/local-preview-fixture.ts`
- **Cleaned up:**
  - Removed preview-only `mobileFrameSrc` prop from `src/features/invitations/components/admin-preview-tabs.tsx` (now unconditionally renders `/admin/preview-frame/${invitationId}`).
- **Preserved intact:** Real Admin Preview (`/admin/invitations/[id]/preview` and `/admin/preview-frame/[id]`), public and guest invitation routes, `InvitationExperience`, `SceneEngine`, `SceneHost`, and all shared invitation components.

---

## 4. Owner Decisions Recorded

1. **Turntable visual approved for Phase 1:** The inline geometric SVG turntable (`TurntableDisc`) in `src/features/themes/custom/watercolor-voyage/scenes/music-scene.tsx` is approved by the owner as the Phase 1 release visual. No replacement watercolor turntable artwork is required for Phase 1. (This visual approval does not establish commercial-use licensing for any asset.)
2. **Manual browser verification confirmed by owner:** The owner explicitly confirmed that manual browser verification was performed. Automated Chrome DevTools verification remains unavailable (`DevToolsActivePort` missing) and is not claimed.
3. **Remote Supabase migrations deferred:** No remote database access, SQL execution, or production activation was performed.

---

## 5. Remaining Release Blockers & Pending Steps

### A. Legal / Licensing Blockers (Must Clear Before Activation)
1. **Figma AI / OpenAI commercial-use clearance:** All 22 Watercolor Voyage assets in `src/features/themes/custom/watercolor-voyage/assets-manifest.ts` remain `verificationStatus: "unresolved"`. Owner must review applicable Figma AI and OpenAI commercial-use & digital-template terms for the account tier and generation dates, record the reference, and update entries to `"verified"`.
2. **Font licensing evidence:** Record exact official license references (e.g., SIL OFL 1.1) for `Cormorant Garamond`, `Lora`, and `Amiri`.

### B. Local End-to-End Integration Checks (Completed — PASS)
Executed against local Docker Supabase (`supabase_db_wedding-invitation`) and the live local Next.js server (`http://localhost:3000`) using disposable local fixtures (cleaned up after verification):
- **Couple Photos:** Auth/Origin/MIME security (`403`/`401`/`400`), PNG & WebP upload (`200` + reachable signed URLs), JPEG replace + old storage file deletion, `DELETE` removal (`null` in DB & public RPC), Admin Preview `200`.
- **RSVP:** `publicRsvpSchema` validation, `submit_public_rsvp` (`invalid_guest`, `attending` 2 guests, single-row update `not_attending` 0 guests), admin `rsvps` query, live personalized SSR (`200`), and `show_rsvp = false` privacy guard.
- **Wishes:** `publicWishSchema` validation, `submit_public_wish` (`pending` hidden from public RPC/SSR), admin `approved` (visible in public RPC/SSR), admin `rejected` (hidden again), and `show_wishes = false` guard.
- **Gift Card (All 5 Presets):** `blue`, `black`, `green`, `yellow`, `gray` verified end-to-end across DB, `get_public_invitation`, Admin Preview (desktop + mobile iframe), and repeated Public SSR requests (including adaptive `/weddinc-mark.svg` on `yellow`).
- **Theme Regression (`modern-minimal` & `classic-elegance`):** Both verified on Public SSR (`200`) and Admin Preview (`200`) with zero regressions.

### C. Pending Remote Database Migrations (Apply in Exact Order)
All three are applied locally only and **not** applied to Supabase Cloud / production:

1. `supabase/migrations/20261211100000_shared_couple_parents_and_music_metadata.sql`
2. `supabase/migrations/20261211130000_couple_profile_photos.sql`
3. `supabase/migrations/20261211140000_gift_card_preset_in_public_rpc.sql`

---

## 6. Technical Verification Results (Post-Cleanup)

- `pnpm.cmd exec tsc --noEmit`: **PASS** (0 errors)
- `pnpm.cmd lint`: **PASS** (0 errors, 0 warnings)
- `pnpm.cmd build`: **PASS** (Next.js 16.5.0 Turbopack; `/dev/watercolor-voyage-preview*` routes absent from build output; real `/admin/invitations/[id]/preview`, `/admin/preview-frame/[id]`, `/invitation/[slug]`, and `/invitation/[slug]/guest/[token]` intact)
- Repository reference search (`watercolor-voyage-preview`, `local-preview-fixture`, `mobileFrameSrc` in `src/`): **PASS** (0 remaining references)
- Live local SSR check on `/invitation/jhidan-restiani` (Botanical Romance): **HTTP 200**
- Local database read-only check (`public.themes`): `botanical-romance`, `classic-elegance`, `modern-minimal` = `true`; `watercolor-voyage` = `false`

---

## 7. Exact Steps Required Before Production Activation

1. Complete and record Figma AI / OpenAI commercial-use license verification and update `assets-manifest.ts` entries from `"unresolved"` to `"verified"`.
2. Record official font license evidence for `Cormorant Garamond`, `Lora`, and `Amiri`.
3. Apply the 3 pending migrations (`20261211100000`, `20261211130000`, `20261211140000`) in chronological order to Supabase Cloud / production during an approved release window.
4. Update `watercolorVoyageManifest` from `status: "stub"` to `status: "ready"` and activate `watercolor-voyage` (`is_active = true`) in `public.themes`.
