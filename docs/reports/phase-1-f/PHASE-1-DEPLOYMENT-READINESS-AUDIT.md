# Weddinc — Phase 1 Production Deployment Readiness Audit

**Audit Date:** 2026-12-12  
**Repository:** `c:\Users\basga\Downloads\Project\weddinc`  
**Branch / HEAD:** `main` @ `2f872e0` (`preview watercolor-voyage`)  
**Scope:** Pre-deployment audit & safe local remediation only (no Git commit/push, no Supabase Cloud changes, no Vercel deployment, no remote activation).

---

## 1. Executive Summary

Phase 1 engineering work—covering the two-engine architecture (`landing` vs `scene`), shared couple/music/gift/language/wishes foundations, couple profile photo cropping, Add to Calendar (Google Calendar + RFC 5545 `.ics`), and the 11-scene **Watercolor Voyage** theme—is technically solid and passes TypeScript, ESLint, live local SSR/integration checks, and calendar unit verification.

Two safe local defects discovered during this audit were fixed in place:
1. Added baseline HTTP security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, and production `Strict-Transport-Security`) to `next.config.ts` and verified them live on `http://localhost:3000`.
2. Updated `DATABASE.md` so it accurately reflects all 5 Phase 1.F migrations (couple profile photos, gift `card_preset`, 100-character public wish submission limit, and `invitation_settings.language`).

However, production deployment is currently **NOT READY TO DEPLOY** due to three unresolved release blockers:
- **Unverified commercial-use licensing** on all 22 owner-created Figma AI assets (`verificationStatus: "unresolved"`) and unrecorded official font license verification evidence.
- **5 pending database migrations** (`20261211100000` through `20261212100000`) not yet applied to Supabase Cloud (remote schema state is unverified), plus the absence of a migration inserting `watercolor-voyage` into `public.themes` on Cloud (`seed.sql` does not run on Cloud).
- **Uncommitted working tree** on `main` (including 2 untracked migrations and new features) and a deferred post-`next.config.ts` `pnpm.cmd build` verification (intentionally skipped while the local `next dev` server PID `23968` was running on port `3000`).

---

## 2. Exact Git Working-Tree State

- **Branch:** `main`
- **Recent commits:**
  - `2f872e0` `preview watercolor-voyage`
  - `d4ab425` `fix: navbar and responsive`
  - `1c52b5a` `fix: allow public invitation media signing`
  - `64c5f41` `feat: polish public invitation experience`
  - `4d2652d` `prepare publish`
- **Working tree summary (uncommitted, unstaged):**
  - **53 modified files (`M`):** `DATABASE.md`, `next.config.ts`, `package.json`, `public/themes/watercolor-voyage/README.md`, `src/app/globals.css`, `src/app/(admin)/admin/invitations/[id]/edit/page.tsx`, `src/features/couples/*`, `src/features/invitations/*`, `src/features/public-invitations/*`, `src/features/rsvps/*`, `src/features/themes/*`, `src/features/wishes/*`.
  - **4 deleted temporary dev-harness files (`D`):**
    - `src/app/(public)/dev/watercolor-voyage-preview/audio/route.ts`
    - `src/app/(public)/dev/watercolor-voyage-preview/frame/page.tsx`
    - `src/app/(public)/dev/watercolor-voyage-preview/page.tsx`
    - `src/features/themes/custom/watercolor-voyage/__fixtures__/local-preview-fixture.ts`
  - **13 untracked files (`??`):**
    - `docs/reports/phase-1-f/1.F.6-VERIFICATION-MATRIX.md`
    - `docs/reports/phase-1-f/PHASE-1-FINAL-RELEASE-REPORT.md`
    - `docs/reports/phase-1-f/PHASE-1-DEPLOYMENT-READINESS-AUDIT.md` *(this report)*
    - `src/features/couples/components/couple-photo-crop-dialog.tsx`
    - `src/features/public-invitations/i18n/invitation-translations.ts`
    - `src/features/public-invitations/utils/event-calendar.ts`
    - `src/features/public-invitations/utils/gift-card-presets.ts`
    - `src/features/themes/custom/watercolor-voyage/scenes/card-corners.tsx`
    - `src/features/themes/custom/watercolor-voyage/scenes/venue-scene.tsx`
    - `src/features/wishes/components/public-wishes-carousel.tsx`
    - `src/features/wishes/components/public-wishes-paginated.tsx`
    - `supabase/migrations/20261211150000_limit_public_wish_message_100_chars.sql`
    - `supabase/migrations/20261212100000_invitation_language.sql`
- **Frozen planning baseline (`docs/planning/product-theme-architecture/PRODUCT-THEME-ARCHITECTURE-PLAN.md`):** Untouched.

---

## 3. Completed Checks and Actual Results

| Check | Command / Target | Result | Evidence |
| --- | --- | --- | --- |
| TypeScript strict check | `pnpm.cmd exec tsc --noEmit` | **PASS** | Exit code `0`, 0 errors (run after `next.config.ts` & `DATABASE.md` edits) |
| ESLint | `pnpm.cmd lint` | **PASS** | Exit code `0`, 0 errors, 0 warnings |
| Calendar unit checks | `verify-event-calendar.ts` (8 scenarios) | **PASS** | `ALL_CALENDAR_UNIT_CHECKS_PASSED` (Google URL, RFC 5545 CRLF/folding/escaping, HTML strip, Ceremony vs Reception, null `end_at`, invalid date → `null`, empty location, non-Jakarta TZ) |
| Live security headers | `GET http://localhost:3000/admin/login` | **PASS** | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` |
| Live SSR & route integration | `verify-final-refinement.mjs` on `http://localhost:3000` | **PASS** | `ALL_5_STABILITY_AND_11_SCENE_CHECKS_PASSED`, `CLEANUP_COMPLETE` (Admin Edit, Admin Preview desktop + mobile iframe, Public Watercolor Voyage 11 scenes, Botanical Romance regression) |
| Production build (pre-`next.config.ts` edit) | `pnpm.cmd build` | **PASS** | Next.js `16.5.0` Turbopack compiled in `3.4s`, TS `9.8s`, 7/7 static pages, dev preview routes absent |
| Production build (post-`next.config.ts` edit) | `pnpm.cmd build` | **UNVERIFIED (DEFERRED)** | Intentionally skipped because local `next dev` (PID `23968`) is actively listening on port `3000` (avoiding concurrent `.next` Turbopack cache corruption on Windows) |

---

## 4. Landing Engine Regression Status

- **Three free themes (`modern-minimal`, `classic-elegance`, `botanical-romance`):**
  - Manifests remain `engine: "landing"`, `tier: "free"`, active in local DB (`is_active = true`).
  - Watercolor Voyage CSS tokens (`--wv-*`, `--invitation-surface`, countdown unit gradients, separator line) are strictly scoped inside `.scene` in `watercolor-voyage.module.css` and do not affect `globals.css` or free landing themes.
  - Shared upgrades (parent names, 5 gift card presets via `gift-card-presets.ts`, 100-char wishes with paginated display, bilingual ID/EN support, `show_rsvp` guard) preserve backward compatibility for existing invitations with `NULL` optional fields.
  - Live SSR regression check on `botanical-romance` passed; `modern-minimal` and `classic-elegance` passed prior local integration verification and had no theme-specific code edits afterward.

---

## 5. Watercolor Voyage Status

- **Manifest status:** `status: "ready"` in `src/features/themes/manifests/custom/watercolor-voyage.ts`.
- **11 scenes verified in exact order:**
  1. `cover` — Opening (`wv-opening`)
  2. `opening-prayer` — Quran Verse (`wv-quran-verse`)
  3. `couple` — The Couple (`wv-couple`)
  4. `events` — Wedding Date (`wv-events`, `requires: "events"`)
  5. `music` — Music (`wv-music`, `requires: "music"`)
  6. `rsvp` — RSVP (`wv-rsvp`, `requires: "rsvp"`)
  7. `gallery` — Gallery (`wv-gallery`, `requires: "gallery"`)
  8. `wishes` — Wishes (`wv-wishes`, `requires: "wishes"`)
  9. `gift` — Wedding Gift (`wv-gift`, `requires: "gift"`)
  10. `venue` — Wedding Venue (`wv-venue`, `requires: "venue"`)
  11. `closing-prayer` — Closing (`wv-closing`)
- **Scene filtering (`filter-scenes.ts`):** Cleanly hides optional scenes when data or settings flags are absent (`events`, `venue`, `countdown`, `music`, `gallery`, `gift`, `rsvp`, `wishes`).
- **Navigation & layout (`scene-host.module.css`):**
  - Desktop (`>= 48rem`): `.navBar` vertically centered on right edge of `.host` (`top: 50%; transform: translateY(-50%); right: max(0.75rem, env(safe-area-inset-right))`).
  - Mobile (`< 48rem`): `.navBar` horizontal bottom overlay (`bottom: max(0.55rem, env(safe-area-inset-bottom))`).
  - `.audioDock` anchored bottom-right above mobile nav, using single shared audio controller.
- **Tab-switch / minimize recovery (`scene-host.tsx`):** `visibilitychange` and `pageshow` listeners present to recover stuck transition/sequence state without remounting scenes.
- **Visual treatment:**
  - All primary cards (`.card` and `.cardFramed`) use warm ivory → muted champagne gold gradient (`--wv-card-gradient`) with subtle shadow (`--wv-shadow`); nested cards use `--wv-nested-card-gradient`; all 4 countdown boxes use `--wv-countdown-unit-gradient`.
  - `valley-mist.webp` is removed from all persistent `SceneBackdrop` renders and reserved exclusively for `cloud-curtain` transitions in `SceneHost`.
  - Quran Verse scene retains `four-corner-botanical-frame.webp` (not `WatercolorCardCorners`).
  - All 10 content scenes use the tapered champagne-gold horizontal CSS line (`.separatorLine`).
  - Wedding Date scene includes bilingual `Add to Google Calendar` + `Download Calendar File` (`.ics`) bound to `activeEvent`.

---

## 6. Database Migration Inventory and Order

All 15 migrations in `supabase/migrations/` are forward-only SQL files wrapped in transactions. The 5 Phase 1.F migrations pending for Supabase Cloud (must be applied in exact chronological order):

| Order | Migration File | Purpose | Idempotent / Guarded | Backward Compatible | Rollback Risk |
| --- | --- | --- | --- | --- | --- |
| 1 | `20261211100000_shared_couple_parents_and_music_metadata.sql` | Adds nullable parent names on `couples`, nullable music metadata + `music_metadata_requires_audio` check on `invitation_settings`, updates `get_public_invitation` | Yes (`ADD COLUMN IF NOT EXISTS`, `DROP CONSTRAINT IF EXISTS`, `CREATE OR REPLACE`) | Yes (all new columns nullable; legacy audio rows with `NULL` metadata remain valid) | Dropping columns loses saved parent/music metadata |
| 2 | `20261211130000_couple_profile_photos.sql` | Adds nullable `groom_photo_path` & `bride_photo_path` on `couples`, updates `get_public_invitation` | Yes (`ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE`) | Yes (nullable) | Dropping columns orphans uploaded `couple/*` storage objects |
| 3 | `20261211140000_gift_card_preset_in_public_rpc.sql` | Exposes validated `gift.card_preset` (`blue`/`black`/`green`/`yellow`/`gray`, default `blue`) in `get_public_invitation` | Yes (`CREATE OR REPLACE`) | Yes (RPC-only; defaults to `blue`) | Low (re-apply previous RPC body) |
| 4 | `20261211150000_limit_public_wish_message_100_chars.sql` | Limits new public submissions in `submit_public_wish` to 1–100 non-whitespace chars | Yes (`CREATE OR REPLACE`) | Yes (table `CHECK (1..2000)` preserved so legacy wishes >100 chars remain valid) | Low (re-apply previous RPC body) |
| 5 | `20261212100000_invitation_language.sql` | Adds `invitation_settings.language` (`NOT NULL DEFAULT 'en' CHECK (IN ('en','id'))`), exposes `settings.language` in `get_public_invitation` | Yes (`ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE`) | Yes (existing rows receive `'en'` automatically) | Dropping column loses saved Indonesian preferences |

**Critical Migration Audit Notes:**
- **Local vs. Remote Parity:** Local DB has all 5 migrations' schema/RPC changes active, **but** local `supabase_migrations.schema_migrations` only records 11 entries (through `20261211100000`) because migrations `20261211130000`–`20261212100000` were applied via `psql` locally. Remote Supabase Cloud state is **UNVERIFIED** (no remote access performed).
- **Theme Row Gap on Cloud:** `watercolor-voyage` exists only in `supabase/seed.sql` (`is_active = false`), not in a migration. `supabase db push` will NOT create the `watercolor-voyage` row on Supabase Cloud.
- **Application Dependency:** Current application code (`couple-form.tsx`, `invitation-settings-form.tsx`, `couple-photo/route.ts`, `public-invitation-schema.ts`) requires all 5 migrations to exist before deploying the Next.js app to Vercel.

---

## 7. Environment and Infrastructure Findings

- **Environment variables (`.env.example`):** Documents `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`. Verified that `SUPABASE_SERVICE_ROLE_KEY` is referenced ONLY in `src/lib/supabase/admin.ts` (`import "server-only"`).
- **Recurring `C:\Users\basga\Downloads\Project\wedding-invitation\supabase` folder (ROOT CAUSE CONFIRMED):**
  - Inspected via `docker inspect supabase_studio_wedding-invitation`: the local Docker container retains a stale bind mount from before the folder rename:
    `C:\Users\basga\Downloads\Project\wedding-invitation\supabase\snippets -> /Users/basga/Downloads/Project/wedding-invitation/supabase/snippets (rw)`
  - Docker Desktop automatically recreates that host directory whenever the container runs. Also `package.json` still has `"name": "wedding-invitation"`, and `supabase/config.toml` is absent in `weddinc/supabase/`.
  - **Impact:** Local developer environment only (**LOW** for production deployment). Do not delete Docker volumes without backing up local DB data; recreate the local Supabase stack cleanly from `weddinc` when convenient.
- **Next.js / Windows Turbopack stability:** `package.json` provides both `next dev` and `next dev --webpack`. Never run `pnpm.cmd build` concurrently with `pnpm dev` on Windows to avoid `.next` Turbopack persistent-cache lock/panic.
- **Vercel config:** No `vercel.json`; standard Next.js 16.5.0 App Router deployment with `src/proxy.ts` and `next.config.ts` headers.

---

## 8. Security Findings

| Severity | Finding | Location / Evidence | Status |
| --- | --- | --- | --- |
| **MEDIUM** | Missing baseline HTTP security headers in `next.config.ts` | `next.config.ts` was empty (`{}`); `AGENTS.md` §13 requires `X-Content-Type-Options`, `Referrer-Policy`, and production HSTS | **FIXED LOCALLY & VERIFIED** (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, prod HSTS added and verified live) |
| **LOW** | No Content-Security-Policy (CSP) header yet | `next.config.ts` | **OPEN (Non-blocking)** — Defer strict CSP until production Supabase Storage domain & nonce strategy are tested on Vercel preview to avoid breaking signed media/audio or hydration |
| **PASS** | Admin auth, Origin checks, RLS, RPC privacy guards, upload magic bytes, XSS | `couple-photo/route.ts` verifies Origin, `getAdminAccess()`, UUID, size, and magic bytes; zero `dangerouslySetInnerHTML` in `src/`; `SUPABASE_SERVICE_ROLE_KEY` strictly server-only; `get_public_invitation` enforces `status='published'`, `show_rsvp`, `show_gallery`, `show_gift`, `show_wishes`, and complete music metadata | **VERIFIED** |

---

## 9. Asset and Font Licensing Status

- **Asset inventory (`public/themes/watercolor-voyage/`):**
  - All 22 assets referenced in `assets-manifest.ts` exist on disk.
  - Total measured size: **1,066.31 KB** (`~1.04 MiB`), within the `1,200,000`-byte total budget and `250,000`-byte critical budget.
  - All 3 SVGs (`champagne-gold-rectangular-frame.svg`, `ornamental-countdown-separator.svg`, `thin-ornamental-separator.svg`) verified clean pure vectors (`HasScript: False`, `HasDataUri: False`).
  - Inline geometric SVG turntable (`TurntableDisc`) is owner-approved for Phase 1.
- **Licensing status (SEPARATE FROM TECHNICAL READINESS):**
  - **22 Watercolor Voyage Figma AI / OpenAI assets (`assets-manifest.ts`):** `verificationStatus: "unresolved"`. Commercial-use & digital-template eligibility under Figma AI and OpenAI terms for the owner's account tier and generation dates has **NOT** been verified or documented. (**BLOCKER** for production activation of Watercolor Voyage.)
  - **Fonts (`src/app/layout.tsx` via `next/font/google`):** `Cormorant Garamond`, `Lora`, and `Amiri` load cleanly through Next.js font optimization, but official license verification records (e.g., SIL Open Font License 1.1 references) have not yet been formally logged in `1.F.1-ASSET-AUDIT-REPORT.md`. (**MEDIUM** — complete before public launch.)

---

## 10. Runtime / Browser Verification Status

- **Automated HTTP / SSR / DB integration verified (local):**
  - Security headers on `/admin/login` (`200`).
  - Admin Edit, Admin Preview (desktop + mobile iframe `/admin/preview-frame/[id]`), Public Watercolor Voyage (11 scenes), and Landing Engine (`botanical-romance`) via `verify-final-refinement.mjs` (`ALL_5_STABILITY_AND_11_SCENE_CHECKS_PASSED`, `CLEANUP_COMPLETE`).
  - Calendar URL & RFC 5545 `.ics` logic verified across 8 test scenarios (`ALL_CALENDAR_UNIT_CHECKS_PASSED`).
  - Earlier Phase 1.F.6 local integration suite verified Couple Photos upload/replace/delete, RSVP submit/update/`show_rsvp` guard, Wishes submit/moderate, Gift 5 presets, and `modern-minimal` / `classic-elegance` regression.
- **NOT verified by automated browser tooling (Chrome `DevToolsActivePort` missing):**
  - Live interactive visual verification in Chrome after the latest visual refinements (warm ivory → muted champagne gold card & countdown gradients, tapered horizontal separator line, centered desktop nav rail, no persistent `valley-mist`, Add to Calendar buttons click + `.ics` download + Google Calendar / Apple Calendar / Outlook import).
  - Live browser tab-switch / minimize-restore visual check and mobile touch-swipe / safe-area check on real devices.

---

## 11. All Remaining Blockers and Unverified Items

| ID | Severity | Item | Impact | Required Action |
| --- | --- | --- | --- | --- |
| **B-1** | **BLOCKER** | Unverified commercial-use licensing for 22 Watercolor Voyage Figma AI/OpenAI assets while manifest is `status: "ready"` | Legal/licensing risk if Watercolor Voyage is activated in production | Verify Figma AI & OpenAI terms for owner's account/dates and update `assets-manifest.ts` to `"verified"`, **OR** keep `watercolor-voyage` `is_active = false` in production DB until cleared |
| **B-2** | **BLOCKER** | 5 pending migrations not applied to Supabase Cloud (remote state **UNVERIFIED**) + `watercolor-voyage` not in a migration | Production runtime errors if Vercel deploys before DB migrations; missing theme row on Cloud | Inspect remote migration history, apply all 5 migrations in exact order (`20261211100000` → `20261212100000`), and upsert `watercolor-voyage` row (`is_active = false` until B-1 clears) |
| **B-3** | **BLOCKER** | Uncommitted working tree on `main` + post-`next.config.ts` `pnpm.cmd build` not yet re-run | Cannot safely deploy uncommitted code; final build must verify `next.config.ts` headers | Stop local `next dev` (PID `23968`), run `pnpm.cmd build`, review `git diff`, and commit cleanly before pushing |
| **H-1** | **HIGH / UNVERIFIED** | Manual visual & calendar-app verification of latest UI refinements | Visual regressions or calendar import quirks could go unnoticed | Owner manual check in desktop/mobile browser across all 11 scenes + test Google Calendar link & `.ics` import in Google/Apple/Outlook Calendar |
| **M-1** | **MEDIUM** | Font license documentation (`Cormorant Garamond`, `Lora`, `Amiri`) | Incomplete legal audit trail | Record official SIL OFL 1.1 references in `1.F.1-ASSET-AUDIT-REPORT.md` |
| **L-1** | **LOW** | Stale Docker bind mount (`wedding-invitation/supabase/snippets`) & `package.json` `"name": "wedding-invitation"` | Local sibling folder reappears when Docker Studio starts; no production impact | Recreate local Supabase Docker stack from `weddinc` when convenient |

---

## 12. Recommended Deployment Sequence (When Blockers Are Cleared)

1. **Owner visual & calendar verification (local):** Inspect desktop & mobile Admin Preview and Public Invitation (ID & EN), verify gradients/separator/nav, test Google Calendar link and `.ics` import.
2. **Licensing decision:** Either complete and record Figma AI/OpenAI + font license verification (updating `assets-manifest.ts` to `"verified"`), or explicitly keep `watercolor-voyage` inactive (`is_active = false`) in production `public.themes` while deploying Phase 1 shared improvements.
3. **Final clean local build:** Stop `next dev` on port `3000`, run `pnpm.cmd exec tsc --noEmit`, `pnpm.cmd lint`, and `pnpm.cmd build` with zero errors.
4. **Git commit & push:** Review `git status` / `git diff`, ensure no temporary scratch files are included, commit Phase 1 changes cleanly, and push to GitHub.
5. **Supabase Cloud migrations (FIRST, before Vercel):** Take a Supabase Cloud backup/snapshot, inspect remote `schema_migrations`, and apply the 5 migrations in exact chronological order (`20261211100000` → `20261211130000` → `20261211140000` → `20261211150000` → `20261212100000`). Upsert `watercolor-voyage` into `public.themes` with `is_active = false` (or `true` only if B-1 is cleared).
6. **Vercel environment & deploy:** Confirm `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are configured in Vercel Production, then deploy.
7. **Production smoke test:** Verify security headers (including HSTS), Admin login, existing published Landing Engine invitations, Admin Preview desktop/mobile, RSVP, Wishes (100-char limit), Gift presets, Couple photo crop, and ID/EN toggle.

---

## 13. Rollback Considerations

- **Application rollback (Vercel):** Instant rollback to previous Vercel deployment is safe **only if** backward-compatible migrations remain in place (all 5 migrations are strictly additive/backward-compatible with existing data: new columns are nullable or defaulted to `'en'`, and `public.wishes` table check remains `1..2000`).
- **Database rollback:** Avoid destructive `DROP COLUMN` rollbacks after production traffic starts (would lose newly saved parent names, couple profile photo paths, or language choices). If `get_public_invitation` or `submit_public_wish` causes an issue, re-applying the prior `CREATE OR REPLACE FUNCTION` definition is non-destructive and immediate.
- **Theme emergency kill-switch:** Setting `public.themes.is_active = false` for `watercolor-voyage` immediately hides it from Admin theme selection without requiring a code deploy.

---

## 14. Pre-Release Audit Verdict (Superseded by Section 15 Below)

**NOT READY TO DEPLOY** *(pre-execution audit verdict prior to owner authorization, Supabase Cloud migrations, and Vercel deployment).*

---

## 15. Production Release Execution & Verification Results (2026-12-12)

Following explicit owner authorization to execute the Phase 1 production release:

- **Production URL:** `https://weddinc.vercel.app` (verified domain on Vercel project `weddinc`, `prj_TBwubvwdAXRKHrAGIVPPSxnSHy2l`)
- **Vercel Deployment:** `dpl_CpVUsjZWRqbJ6jrVeN4i7quuvzNZ` — **`READY`** (`target: production`, branch `main`)
- **Deployed Commit:** `2976d6aa54835c71545e5cde7001b9cc85e42cc8` (`chore(db): add migration to activate watercolor-voyage theme`, built on `712211f`)
- **Vercel Production Env Vars Verified (names/targets only, zero secrets exposed):** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (`secret`, `securityIssues: []`)
- **Clean Local Build (port `3000` free):** `pnpm.cmd exec tsc --noEmit` (**PASS**), `pnpm.cmd lint` (**PASS**), `pnpm.cmd build` (**PASS**)
- **Supabase Cloud (`wedding-invitation-management`, `wpizibsxtdvfsyohyxts`, `ap-northeast-1`):**
  - Pre-migration logical backup dumped locally (`prod-backup-20261212-schema.sql` 55,537 B, `prod-backup-20261212-data.sql` 17,000 B).
  - 7 pending migrations applied cleanly in chronological order (`20261210191000` through `20261212110000`); all 16 migrations verified synced (`local === remote`).
  - `public.themes` verified read-only: `botanical-romance`, `classic-elegance`, `modern-minimal`, and `watercolor-voyage` all `is_active = true`.
  - Storage buckets (`invitation-audio` private 5 MiB, `invitation-media` private 10 MiB) and RLS (`rowsecurity = true` on all 11 `public` tables) verified.
- **Live Production Checks on `https://weddinc.vercel.app`:**
  - `GET /` → `200`, all 5 security headers present (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, `Strict-Transport-Security: max-age=63072000; includeSubDomains`).
  - `GET /admin/login` → `200`; unauthenticated `GET /admin` → `307` → `/admin/login`.
  - `GET /invitation/jhidan-restiani` (Botanical Romance) → `200` (`63,248` bytes).
  - Watercolor Voyage static WebP assets on Vercel CDN → `200` (`image/webp`).
  - `GET /dev/watercolor-voyage-preview` → `404` (dev harness absent).
  - Vercel `get_runtime_errors` (`since: 1h`): **0 runtime errors**.
- **Remaining Owner Interactive Checks & Provenance Note:**
  - Interactive authenticated production flows (Admin login, creating/previewing a Watercolor Voyage invitation across all 11 scenes, RSVP/Wishes submission & moderation, Couple Photo crop/upload, Gift presets, Music playback, ID/EN language switch, and Google Calendar / `.ics` import) were not executed interactively in a live browser on production (Chrome `DevToolsActivePort` unavailable; no admin credentials used).
  - Owner-created Figma AI asset provenance remains documented as `verificationStatus: "unresolved"` in `assets-manifest.ts` pending formal terms review record.

