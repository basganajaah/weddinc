# Weddinc — Product & Theme Architecture Plan

> **FROZEN PLANNING ARTIFACT.** This document is the approved-for-review planning baseline for two phases of work. It must not be silently revised as implementation progresses. A change of direction requires a separately approved decision or a new planning document. Nothing in this document has been implemented. All TypeScript snippets are **illustrative examples, not final contracts**.

- Date of inspection: 2026-12-10
- Scope: Phase 1 (Theme Architecture & System Separation) and Phase 2 (Weddinc Product Design & Experience). Exactly two phases.
- Labels used: **[Verified]** = observed in repository files; **[Recommendation]** = proposed, not existing; **[Unverified]** = needs owner/provider verification.

---

## 1. Executive Summary

Weddinc today is a working single-admin invitation manager with three landing-page themes. **[Verified]** The "theme renderer" is only a CSS-variable wrapper (`src/features/themes/renderers/registry.tsx`); the actual page structure, cover animation and per-theme ornaments live as `themeKey` conditionals inside `public-invitation-renderer.tsx`, `public-invitation-experience.tsx` and `invitation-ambient-stage.tsx`. There is no concept of an "experience engine" yet, and `/` simply redirects to `/admin`.

**Core recommendations**

1. Introduce an **experience-engine dispatch layer** above the current renderer. The existing implementation is moved, unchanged in behavior, behind a `landing` engine; a new `scene` engine is added beside it. One invitation → one engine, resolved from the assigned theme's slug via a **source-controlled manifest registry**.
2. **Zero database migration for Phase 1.** Engine, tier (free/custom) and scene configuration live in source-controlled manifests keyed by `themes.slug`. The `themes` table remains the identity/availability/assignment record (`is_active`, FK from `invitations.theme_id`). Add DB columns only if a concrete need appears (see §6).
3. **No new dependencies.** Build scene motion with a typed registry over CSS transitions/keyframes and the Web Animations API, matching the current stack (no animation library is installed).
4. Reusable theme artwork goes to **`public/themes/<slug>/`** (source-controlled, CDN-cached by Vercel); customer uploads stay in Supabase Storage.
5. Build the **marketing website** as a new `(marketing)` route group decoupled from invitation renderers, using **static demo fixtures** (no Supabase reads, no real tokens/guests/media).
6. **Contact-first MVP** via a `wa.me` link (free, no backend). Customer registration/approval/ownership is documented as a future design; the schema is **not** safe for multiple customers today.
7. **Documentation**: keep `AGENTS.md` as the single canonical instruction source; reduce `.github/copilot-instructions.md` to a pointer; no separate Antigravity rulebook; `DATABASE.md` is out of date and needs a refresh.
8. Two findings need owner attention regardless of this roadmap: a probable **RSVP-visibility regression** in the latest `get_public_invitation` migration (§11) and **documentation drift** in `DATABASE.md` (§17).

---

## 2. Current Architecture Findings

### 2.1 Stack (verified from `package.json`, `next.config.ts`)

| Item                 | Finding                                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework            | Next.js `16.5.0` App Router, React `19.3.1`, TypeScript `^5`, Tailwind `4.3.3`, Zod `^4.6.7`, Lucide `^1.88.0`                               |
| Supabase             | `@supabase/ssr ^0.12.7`, `@supabase/supabase-js ^2.120.0`, CLI `3.5.0`                                                                       |
| Other                | `@teispace/next-themes ^3.1.1`, `react-day-picker ^10.0.2`, `pnpm@12.18.0`                                                                   |
| Animation            | **No animation library installed.** Motion is CSS in `src/app/globals.css` (3,027 lines) plus `IntersectionObserver`/React state             |
| Tests/forms          | Vitest, React Testing Library, Playwright and React Hook Form (listed in `AGENTS.md`) are **not** in `package.json`; no `test` script exists |
| `next.config.ts`     | Empty config: no `images` config, no security headers                                                                                        |
| Request interception | `src/proxy.ts` (Next 16 proxy convention)                                                                                                    |

> `AGENTS.md` states that this Next.js version has breaking changes and that `node_modules/next/dist/docs/` must be read before writing code. This planning task did not read those docs; **every implementation subphase must do so first** (App Router route groups, `proxy`, caching/revalidation, `next/image`, metadata).

### 2.2 Theme system (verified)

| File                                                 | Role                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/features/themes/schemas/theme-schema.ts`        | Zod `themeConfigurationSchema` (`version`, `palette`, `typography`, `layout`; `.passthrough()`) and `themeRecordSchema` (`id,name,slug,description,thumbnail_path,configuration,is_active`)                                                                                                                                                |
| `src/features/themes/types.ts`                       | Inferred types, result unions                                                                                                                                                                                                                                                                                                              |
| `src/features/themes/services/themes.ts`             | Lists active themes / checks a theme is active (queries `public.themes`)                                                                                                                                                                                                                                                                   |
| `src/features/themes/components/theme-selection.tsx` | Admin radio cards with palette/typography swatches only; no tier/engine concept                                                                                                                                                                                                                                                            |
| `src/features/themes/renderers/registry.tsx`         | `resolveInvitationThemeRenderer(slug)` returns one of `modern-minimal \| classic-elegance \| botanical-romance \| generic` (unknown slugs → `generic`). `InvitationThemeRenderer` renders `ThemeFrame`, a `div.invitation-theme` that sets `--invitation-*` CSS variables and `data-theme-*` attributes. It does **not** control structure |
| `supabase/seed.sql`                                  | Seeds the three themes with `version/palette/typography/layout` config, `ON CONFLICT (slug) DO NOTHING`                                                                                                                                                                                                                                    |

### 2.3 Public rendering flow (verified)

```
/invitation/[slug]                      -> (public)/invitation/[slug]/page.tsx
/invitation/[slug]/guest/[token]        -> (public)/invitation/[slug]/guest/[token]/page.tsx
        └─> PublicInvitationPage (server)               public-invitation-page.tsx
              ├─ getPublicInvitation(slug, token)       services/public-invitations.ts
              │     ├─ rpc get_public_invitation        (anon-capable, SECURITY DEFINER)
              │     └─ createAdminClient() signed URLs  (service role; media + desktop variant + audio, 1h)
              ├─ builds rsvpContent / wishesContent     (PublicRsvpForm / PublicWishes, server-action bound)
              └─ <PublicInvitationExperience>           (client) cover curtain, <audio>, opened state
                    └─ <InvitationThemeRenderer>        CSS-var frame
                          └─ <PublicInvitationRenderer withThemeWrapper={false}>
                                split layout: InvitationAmbientStage + <main> sections
```

- `public-invitation-experience.tsx` locks `document.body.style.overflow = "hidden"` until opened, owns audio playback, and contains **hard-coded cover markup per theme**.
- `public-invitation-renderer.tsx` contains the landing-page sections (hero, couple, countdown, events, gallery when `show_gallery && media.length > 1`, gift, RSVP/wishes via slots) with **inline per-theme branching**.
- `invitation-reveal.tsx` implements scroll-reveal via `IntersectionObserver` and already honors `prefers-reduced-motion`.
- `src/app/(public)/layout.tsx` wraps all public pages in `div.invitation-theme min-h-dvh font-serif`. Neither invitation route exports `generateMetadata` (verified: only `page.tsx` bodies), although `AGENTS.md` requires metadata/social previews.
- `src/features/invitations/services/revalidation.ts` revalidates `/invitation/${slug}` and `/invitation/${slug}/guest/[token]`.

### 2.4 Admin Preview (verified)

`src/app/(admin)/admin/invitations/[id]/preview/page.tsx` calls `getAdminInvitationPreview` (`src/features/invitations/services/invitation-preview.ts`, which builds a `PublicInvitation` via the admin user's Supabase client, validated by `publicInvitationViewSchema`) and renders **`<PublicInvitationRenderer guest={null} invitation=… />` directly**, with `withThemeWrapper` defaulting to `true`. Consequences:

- Preview **bypasses `PublicInvitationExperience`**: no cover, no audio player, no opened-state provider, and no RSVP/Wishes content (slots are not passed; `wishes: []`).
- It renders inside the admin layout `<main>` (max-width container) rather than full-viewport.
- Preview signs media with the admin's session client; the public path uses the service-role client.
- Preview therefore **does not currently show the real public experience**. A scene-based theme previewed this way would show nothing meaningful. This is a hard constraint on the design (§5, §8).

### 2.5 Routing, auth, proxy (verified)

- `src/app/page.tsx`: `redirect("/admin")`. There is no marketing surface.
- Route groups present: `(admin)/admin/*`, `(auth)/admin/login`, `(public)/invitation/*`, plus `api/admin/invitations/[id]/{media,audio}`.
- `src/app/(admin)/admin/layout.tsx` calls `requireAdmin()` (`src/features/auth/authorization.ts`: `getClaims()` then a `profiles` row lookup; forbidden → `notFound()`).
- `src/proxy.ts` runs `updateSession` (`getClaims()` token refresh) for every path except common static extensions. The matcher excludes `svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?|ttf|otf` — **not** `avif`, `mp3`, `json` or `mp4`. Public, marketing and demo pages would all incur this call unless scoped.
- `src/app/layout.tsx`: Geist + Cormorant Garamond fonts, `ThemeProvider` with storage key `wedding-admin-theme` applied app-wide.

### 2.6 Database and access control (verified from migrations)

Ordered migrations: `…143000_initial_schema`, `…194500_add_guest_whatsapp_distribution`, `…203500_public_invitation_access_rpc`, `…205200_restrict_invitation_publication_status`, `…211500_invitation_media_storage`, `…213000_invitation_audio_storage`, `…233400_phase_4d_rsvp_wishes`, `…233500_fix_public_guest_rsvp_payload`, `20261209142500_media_desktop_variant`.

- `profiles` is the admin allowlist; `public.is_admin()` = "has a profile row" (`SECURITY DEFINER`).
- All ten tables: RLS enabled, `anon` has no table grants, and every authenticated operation has a **`RESTRICTIVE` `is_admin()` policy** plus a permissive one. There is **no ownership column** on `invitations`.
- `themes`: `id, name, slug (unique), description, thumbnail_path, configuration jsonb (object), is_active`. `invitations.theme_id` is nullable, `ON DELETE SET NULL`. Publishing requires an active theme (`set_invitation_publication_status`).
- `get_public_invitation(p_slug, p_guest_token)` is `SECURITY DEFINER`, returns an allow-listed JSON payload (theme `name/slug/description/thumbnail_path/configuration`, couple, events, settings with gift config only when `show_gift`, media paths only when `show_gallery`, ≤100 approved wishes only when `show_wishes`, guest name + own RSVP).
- Storage: private buckets `invitation-media` (JPEG/PNG/WebP, 10 MiB per `DATABASE.md`; migration file not re-read in this task) and `invitation-audio` (5 MiB; mp3/wav/ogg). Public pages use **service-role** signed URLs (1 hour).
- Public RSVP/wish submissions use scoped RPCs with a private rate-limit table (60 accepted attempts/invitation/min per `DATABASE.md`; migration body not re-read).
- `supabase/.temp/linked-project.json` exists locally, which suggests the CLI has been linked to a project; contents were not read.

### 2.7 Assets (verified)

`public/` contains only default Next SVGs and `weddinc-logo.svg`, `weddinc-mark.svg`, `weddinc-mark-light.svg`. No `public/themes/` directory exists. Other agent tooling directories exist at repo root (`.kilo`, `.github`) and were not inspected beyond Copilot instructions.

---

## 3. Strengths and Limitations

**Strengths**

- Strong, consistent security model: RLS + restrictive admin gates, allow-listed public RPC, token-scoped RSVP, signed private media.
- Public data contract is Zod-validated end to end (`publicInvitationViewSchema`), reusable by any engine.
- RSVP/Wishes arrive as pre-bound server-action slots (`rsvpContent`, `wishesContent`), so a different engine can reuse them unchanged.
- Existing reduced-motion handling and CSS-variable theme tokens.
- Admin theme selection and publish-time active-theme check already exist.

**Limitations**

- No engine abstraction: theme identity is a string match; per-theme markup is scattered over three components and `globals.css`.
- Unknown slugs silently fall back to `generic`, so a custom theme with no renderer would degrade quietly to a landing page.
- `PublicInvitationExperience` is coupled to landing behavior (cover overlay, body scroll lock, audio) — scene engine would need these concerns but not the layout.
- Admin Preview does not use the real experience wrapper (§2.4).
- `themeConfigurationSchema` is `.passthrough()` and only validates palette/typography/layout; there is no schema for engine or scenes.
- No metadata for public invitations; no marketing site; `/` redirects to admin.
- Single `ThemeProvider` storage key named for admin, applied to public pages too.
- `globals.css` is a 3,027-line single stylesheet; adding scene styles there would worsen cohesion.
- Data model is single-owner (§15).

---

## 4. Recommended Two-Engine Theme Architecture

```
Invitation ──theme_id──> themes row (identity, availability)
                              │ slug
                              ▼
                  Theme manifest registry (source code)
                              │ engine = "landing" | "scene"
                 ┌────────────┴────────────┐
                 ▼                         ▼
        Landing engine             Scene engine
   (current implementation,    (new: scene host, navigation,
    behavior unchanged)         transition registry, scene set)
                 └────────────┬────────────┘
                              ▼
          Shared: data contract, RSVP/Wishes slots, audio,
          gallery data, countdown logic, formatting helpers
```

Rules **[Recommendation]**:

1. Exactly one engine per invitation, resolved from the theme manifest, never from invitation settings.
2. The three free themes remain `landing`. No visual or behavioral change; Phase 1 moves/wraps code only.
3. Custom themes are authored in the repo and released with a deploy; admins only _select_ them. No theme builder.
4. Unknown slug handling: keep `generic` landing fallback for **free/legacy** compatibility, but a manifest that exists with `engine: "scene"` must never fall back to landing silently; if its renderer fails validation, show a controlled error state in preview and a safe fallback in public (decision in §21).
5. Shared pieces (countdown formatting, event formatting, `getSafeExternalUrl`, gift parsing, gallery URLs, audio) are extracted into engine-neutral helpers only when the scene engine actually needs them (avoid premature abstraction).

---

## 5. Folder Structure and Renderer Selection

**[Recommendation]** — additive; existing paths stay until a dedicated move subphase.

```
src/features/themes/
  manifests/
    index.ts                  # registry: slug -> manifest (typed, validated at module load/in tests)
    free/modern-minimal.ts
    free/classic-elegance.ts
    free/botanical-romance.ts
    custom/watercolor-voyage.ts
  schemas/                    # existing + manifest/scene-config Zod schemas
  engines/
    types.ts                  # engine-neutral props (invitation, guest, slots, mode)
    resolve-engine.ts         # slug -> { engine, manifest } | fallback
    landing/                  # wrapper around current PublicInvitationRenderer/Experience
    scene/
      scene-host.tsx          # client: active scene, navigation, lifecycle
      navigation/ motion/     # transition registry, hooks
  custom/
    watercolor-voyage/
      scenes/ components/ assets-manifest.ts
src/features/public-invitations/   # data, schemas, shared sections stay here
public/themes/<slug>/              # bundled, licensed theme artwork
```

**Dispatcher** (illustrative): a server component `InvitationExperience` receives `{ invitation, guest, rsvpContent, wishesContent, mode }`, resolves the manifest from `invitation.theme?.slug`, and renders the landing or scene engine.

`mode: "public" | "admin-preview" | "demo"`:

- `public`: full-viewport, owns body scroll lock/audio as today.
- `admin-preview`: **must** use the same dispatcher (fixes today's divergence), but contained in a bounded frame (e.g., fixed-height container or iframe-free scoped viewport), without locking `document.body` scroll, with RSVP/Wishes slots replaced by inert previews or hidden, and no writes.
- `demo`: marketing-site fixtures; actions disabled/simulated.

Both existing routes (`/invitation/[slug]`, `/invitation/[slug]/guest/[token]`) and their URL contracts remain unchanged; only the component they render through changes.

---

## 6. Theme Identity, Manifest, Configuration Model

### 6.1 Where each piece lives

| Concern                                                                                                      | Location                                    | Why                                                                                            |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Theme existence, slug, name, description, `is_active`, assignment FK                                         | `themes` table (existing)                   | Already drives admin selection, publish check, RLS-protected assignment                        |
| Engine (`landing`/`scene`), tier (`free`/`custom`), scene list, transitions, asset manifest, ornament choice | **Source manifest** keyed by slug           | Authored by developer; versioned with code; needs no migration; cannot hold executable content |
| Palette/typography/layout tokens for landing themes                                                          | Existing `themes.configuration` (unchanged) | Existing contract; keep                                                                        |
| Reusable artwork                                                                                             | `public/themes/<slug>/`                     | Static, cacheable                                                                              |
| Customer media/audio                                                                                         | Supabase Storage                            | Existing                                                                                       |

**Recommendation:** no schema change in Phase 1. Revisit optional `themes.engine` / `themes.tier` columns **only** if admins/marketing queries need to filter themes server-side by those fields without importing manifests, or if drift between manifests and DB rows becomes a real problem. If added later: additive migration, `CHECK` constraints, backfill the three seeded rows, update `DATABASE.md`, and update the public RPC payload and `publicThemeSchema` together.

**Consistency guard [Recommendation]:** a build-time/test-time check that every active `themes.slug` has a manifest, and the admin theme list marks themes lacking a manifest as unavailable. Seeding the new custom theme row (`watercolor-voyage`) is an operational data step (seed/SQL) that needs owner approval; the repo's seed uses `ON CONFLICT DO NOTHING`.

### 6.2 Illustrative types (examples only)

```ts
// ILLUSTRATIVE — not a final contract
type ThemeTier = "free" | "custom";
type ExperienceEngine = "landing" | "scene";

interface ThemeManifestBase {
  slug: string; // must equal themes.slug
  tier: ThemeTier;
  engine: ExperienceEngine;
  displayName: string;
  previewImage?: string; // path under public/themes/<slug>/
  manifestVersion: number;
}

interface LandingThemeManifest extends ThemeManifestBase {
  engine: "landing";
  tier: "free"; // future free themes also landing
  // tokens remain in themes.configuration; ornaments selected by key
  ornamentSet?: "none" | "classic" | "botanical" | string;
}

type SceneId =
  | "cover"
  | "opening-prayer"
  | "couple"
  | "events"
  | "gallery"
  | "gift"
  | "rsvp"
  | "wishes"
  | "closing-prayer";

interface SceneDefinition {
  id: SceneId;
  component: SceneComponentKey; // key into a code-side component map, never code in data
  requires?: "events" | "gallery" | "gift" | "rsvp" | "wishes" | "countdown";
  enter: MotionRef; // { effect: "fade", params: {...} }
  sequence?: SequenceStep[]; // ordered, declarative
  assets?: string[]; // theme-relative asset keys
}

interface SceneThemeManifest extends ThemeManifestBase {
  engine: "scene";
  scenes: SceneDefinition[];
  transitions: Record<string, MotionRef>; // named, validated against registry
  navigation: {
    wheel: boolean;
    swipe: boolean;
    keys: boolean;
    buttons: boolean;
    lockMs: number;
  };
  reducedMotion: "crossfade" | "instant";
}
type ThemeManifest = LandingThemeManifest | SceneThemeManifest;
```

Validated at load with Zod (discriminated union on `engine`), including: scene IDs unique, referenced component keys and motion effects exist in registries, `requires` mapped to real settings flags.

---

## 7. Motion Registry and Per-Transition Sequencing

**[Recommendation]** A single typed registry; manifests reference effects by name plus validated parameters.

```ts
// ILLUSTRATIVE
const transitionRegistry = {
  fade:  { paramsSchema: z.object({ durationMs: z.number().min(150).max(1500), easing: easingSchema }),
           run: (ctx, p) => /* WAAPI or class toggle */ },
  wipe:  { paramsSchema: z.object({ durationMs: ..., direction: z.enum(["left","right","up","down"]) }),
           run: ... },
} as const;
type TransitionName = keyof typeof transitionRegistry;
type MotionRef = { effect: TransitionName; params?: unknown /* validated per effect */ };
```

- Watercolor Voyage: three `fade` references with different parameters. A hypothetical future theme: one `fade` + two `wipe` — only manifest differs; engine unchanged.
- **Scene sequences**: ordered steps (`{ target, effect, delayMs, durationMs }`) from a small effect vocabulary (`fade`, `rise`, `draw`, `reveal`). Targets are named slots exposed by the scene component, not arbitrary selectors.
- **Implementation basis**: CSS transitions/`@keyframes` and the Web Animations API (no new dependency); animate only `opacity` and `transform` where possible; avoid layout-thrashing properties.
- **Reduced motion**: read `prefers-reduced-motion` (reuse the approach in `invitation-reveal.tsx`); manifest `reducedMotion` policy replaces transitions with a short crossfade or instant swap; sequences collapse to final state.
- **Lifecycle/cleanup**: every running animation is registered with the scene host and cancelled on scene change/unmount; use `AbortController`/animation `.cancel()`; timers cleared (the current code already cleans timers in effects). A transition lock prevents overlapping navigation.
- **Safety**: manifests contain only enum names and bounded numbers; nothing from Supabase selects behavior; Supabase never stores components, code or free-form animation instructions.
- **Responsive**: params may be given per breakpoint class (`mobile`/`desktop`) with a small fixed set; heavy effects have a mobile variant or are disabled on low-capability signals (e.g., `prefers-reduced-data` where supported — verify support before relying).

---

## 8. Scene Navigation and Lifecycle

- **Host**: client `SceneHost` receives the resolved scene list (after filtering by `requires` against settings/data, so disabled sections such as gallery/gift/RSVP/wishes simply produce no scene).
- **Viewport model**: active scene fills `100dvh`; inactive scenes are not rendered visibly (render active ± neighbor for preload). Not a long page.
- **Inputs**: wheel (debounced, accumulate threshold), touch swipe (pointer events with velocity/distance threshold), keyboard (Arrow/Page/Home/End), explicit prev/next buttons and scene indicators. Buttons are required so the experience works without gestures (accessibility).
- **State**: `activeIndex`, `isTransitioning` lock, direction; optional URL hash reflection for deep-linking is a decision item (§21); do not break `/invitation/[slug]` URL contract.
- **Accessibility**: scenes as `section`s with headings; only the active scene exposed to assistive tech (`inert`/`aria-hidden` on others); focus moved to the scene heading after transition; visible focus states; live-region "Scene 3 of 7"; forms (RSVP/Wishes) must remain fully keyboard-usable and not trapped by wheel/swipe handlers (scene content that scrolls internally must consume wheel/touch before navigation).
- **Tall content**: RSVP/Wishes/events can exceed one viewport; the scene allows internal scroll with navigation only at scroll boundaries.
- **Opening/audio**: reuse existing open gesture + audio ownership logic (extract the audio part of `PublicInvitationExperience` so both engines share it); keep `preload="none"` behavior.
- **Body scroll**: in `public` mode lock scroll like today; **never** in `admin-preview`/`demo` (use a contained viewport).
- **Cleanup**: remove listeners, cancel animations, restore overflow on unmount.
- **Mobile**: handle dynamic viewport (`dvh`), iOS overscroll/pull-to-refresh interaction, orientation change (re-layout without resetting scene).

---

## 9. Static Assets vs Supabase Storage

|           | Theme assets                                       | Customer media                                            |
| --------- | -------------------------------------------------- | --------------------------------------------------------- |
| Location  | `public/themes/<slug>/`                            | Supabase Storage (`invitation-media`, `invitation-audio`) |
| Owner     | Developer, in git                                  | Admin per invitation                                      |
| Access    | Public static, cacheable                           | Private bucket + signed URLs (1h)                         |
| Licensing | Must be commercially usable; record source/license | Customer responsibility                                   |

**[Recommendation]**

- Bundle only artwork that must be pixel-stable: watercolor florals, paper textures, envelope parts, decorative dividers. Prefer **SVG** for line/ornament work and **WebP** for painted textures; an `.avif` option is possible but note the `proxy.ts` matcher does not exclude `.avif` (static files under `public/` would still pass through the proxy and call `getClaims()`; add to the matcher when assets are added).
- Set explicit **payload budgets** per theme (owner to approve; suggested starting targets: first scene critical assets small enough for fast mobile load; lazy-load later scenes; avoid full-bleed PNGs). Use `next/image` where it helps; note `next/image` optimization consumes provider image-optimization quota — **[Unverified]** current free-tier image optimization limits must be checked before relying on it; pre-optimizing assets offline avoids the dependency.
- Preload only the active+next scene's assets; decode asynchronously; provide dimension attributes to avoid layout shift.
- Caching: files under `public/` are served by the Vercel CDN; immutable caching requires versioned filenames or query strings **[verify default cache headers before launch]**. A `headers()` entry in `next.config.ts` could set long cache for `/themes/*` — requires owner approval since `next.config.ts` has no config now.
- Assets are not generated or downloaded in this task. Each asset needs a recorded license (e.g., self-created, CC0, or permissive) in a manifest/README beside the assets. **Do not use paid asset platforms.** AI-generated or hand-painted original art by the owner is the safest licensing posture; any third-party asset must be verified **[Unverified]**.
- Never copy customer uploads into `public/`.

---

## 10. Watercolor Voyage Architecture

- Location: `src/features/themes/custom/watercolor-voyage/` + `public/themes/watercolor-voyage/` + manifest `manifests/custom/watercolor-voyage.ts`. Fully separate from the three free themes; shares only engine and data helpers.
- **Proposed scene sequence (to be approved)**: Cover/envelope → Opening (Quranic verse + prayer) → Couple → Events (+countdown) → Gallery* → Gift* → RSVP* → Wishes* → Closing (prayer + thanks). `*` conditional on `invitation.settings` toggles/data. Count is variable per invitation. Three fade transitions with distinct durations/params per the agreed direction.
- **Sacred text policy**: no text is invented or generated by this plan. The opening/closing verses and prayers must come from a **verified source** (the owner supplies exact Arabic text, translation, and citation or approves a named reputable edition). Store the approved text in source as reviewed constants with citation metadata, render Arabic with correct `dir="rtl"`, `lang="ar"` and an appropriate Arabic font (loading a font via `next/font` is a decision; licensing must be checked), never truncate, and have the owner proofread before release. Not placed in Supabase (immutable reviewed content).
- **Data reuse**: couple, events, countdown, gallery URLs, gift, RSVP/Wishes slots, audio all come from the existing `PublicInvitation` payload.
- **Empty/edge states**: no couple (draft preview), no events, one photo, no photos, long names, long Arabic text, no audio.
- **Typography/art**: watercolor stationery look implemented with layered static images, CSS blend/opacity, and subtle parallax limited to transform; avoid heavy canvas/WebGL.
- **Photos**: customer photos come through `invitation.media` (signed URLs), shown in a frame component; never required for the theme to look complete.
- **Theme row**: requires a `themes` record (`watercolor-voyage`, `is_active`) — data/seed step, owner approval.

---

## 11. Backward Compatibility and Regression Considerations

| Contract                                             | Requirement                                                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Public routes `/invitation/[slug]`, `/guest/[token]` | URLs, 404 behavior, token validation unchanged                                                     |
| Guest tokens                                         | Still validated server-side in `get_public_invitation`; engines never receive token or guest lists |
| RSVP / Wishes                                        | Same server actions/slots; scene engine renders slots, does not reimplement                        |
| Moderation, rate limits                              | Unchanged (RPC + private table)                                                                    |
| Events, Gift, Gallery, Audio                         | Same data; section visibility from settings continues to gate content                              |
| Media signing                                        | Service-role signing stays server-side only                                                        |
| Admin Preview                                        | Must move to the dispatcher (mode `admin-preview`); preserve status banner and admin gating        |
| Super admin access                                   | `requireAdmin` unchanged                                                                           |
| Existing records                                     | Theme assignments by FK remain valid; slugs unchanged; no data migration                           |
| Visual parity                                        | Landing themes verified by before/after screenshots at mobile/desktop                              |

**Known issue — probable regression [Verified in SQL, runtime behavior not tested]:** `20261208233500_fix_public_guest_rsvp_payload.sql` returns a guest's RSVP only when `settings.show_rsvp` is true. The later `20261209142500_media_desktop_variant.sql` redefines `get_public_invitation` and returns the guest's RSVP **without** that `show_rsvp` check (it keys the guest block on `v_guest_id`). This may reveal a guest's own RSVP in the payload when RSVP is disabled (low severity: only the guest's own data, but it contradicts `DATABASE.md`). Recommend fixing in a small additive migration with an explicit owner decision; **not** part of this plan's phases unless approved, because Phase 1 requires no DB change.

Other notes: `getPublicInvitation` creates the service-role client before the RPC call even for not-found cases — fine functionally; minor efficiency opportunity only.

---

## 12. Public Marketing Website — Information Architecture

**[Recommendation]** New route group `src/app/(marketing)/` with its own layout (distinct fonts/tokens from admin and invitations). `src/app/page.tsx` becomes the home page (currently redirects to `/admin`); a secondary "Sign in" link goes to `/admin/login`. Keep admin routes and URLs unchanged.

| Route                               | Purpose                                                                                                  |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/`                                 | Hero + brand positioning, featured themes, how it works, CTA                                             |
| `/themes`                           | Catalog: free vs custom clearly labeled, landing vs immersive tags                                       |
| `/themes/[slug]`                    | Detail: description, visual preview gallery, what's included, "Request this theme" CTA, "View live demo" |
| `/demo/[slug]`                      | Isolated live demo (see §13)                                                                             |
| `/how-it-works` (or section on `/`) | Contact-first ordering steps                                                                             |
| `/faq` (or section)                 | FAQ                                                                                                      |
| `/contact` (or CTA section)         | WhatsApp request flow                                                                                    |
| `/admin/login` (existing)           | Footer/header secondary link                                                                             |

Sections from the brief: hero; theme showcase; theme detail; demo; features/benefits; how it works; testimonials; FAQ; contact CTA; secondary login. **Testimonials are omitted until genuine ones exist** (a placeholder section is not shipped). No invented prices, claims, guarantees or statistics; pricing is shown only if the owner supplies it. Features list is limited to facts verified in code (RSVP, wishes with moderation, events, gift info, gallery, audio, personalized guest links, countdown).

Design: premium, wedding-stationery feel; avoid generic SaaS templates; reuse tokens carefully; keep client JS minimal (Server Components by default); use Lucide icons. Marketing pages may be statically rendered, which is acceptable because they contain no per-user data (AGENTS.md: "do not assume everything should be cached" — here caching is safe because content is static).

---

## 13. Theme Showcase and Isolated Demo Strategy

- **Demo data = static fixtures in source** (`src/features/marketing/demo/fixtures.ts`), typed as `PublicInvitation`, with a fictional couple, fictional events, **no real guest names or tokens**, and demo imagery that is bundled and license-cleared (not customer uploads). The demo **does not call** `get_public_invitation`, `createAdminClient`, or any Supabase API.
- **Rendering**: the dispatcher in `demo` mode with fixture data. RSVP/Wishes slots are replaced by `DemoRsvp`/`DemoWishes` components that show the UI but **do not persist or call server actions** (clearly labeled "demo"). Audio: omitted or a bundled, licensed sample; no signed URLs.
- **Why not a real "demo invitation" row in the DB**: it would expose a real slug on production RPCs/RSVP rate limit, risk polluting stats, and require cleanup. Fixtures avoid all of that. (Alternative — a dedicated published demo invitation — is rejected for isolation reasons.)
- **Desktop/mobile preview**: demo page offers a device-frame toggle (desktop viewport vs mobile-width frame implemented with a width-constrained container; if a true viewport is needed for `dvh`-based scenes an `iframe` pointing to `/demo/[slug]?embed=1` is the isolated option) — decision in §21.
- **Noindex**: demo routes use `robots: noindex` to avoid duplicate-content/spam surface (owner may choose otherwise).
- **No admin capabilities, no cookies/session reads** on marketing/demo pages; scope `proxy.ts` matcher to skip them (§16).
- **Decoupling**: marketing imports only the dispatcher's public interface + fixtures; it never imports landing/scene internals.

---

## 14. Customer Journey and Contact-First MVP Workflow

1. Visitor lands on `/` → explores `/themes` → opens `/themes/[slug]` → views `/demo/[slug]`.
2. CTA "Request this theme" → `https://wa.me/<owner-number>?text=<prefilled message including theme name>` (free, no backend, no API key). Owner supplies the number and message template; `wa.me` behavior on desktop/mobile is standard but confirm the number format with the owner.
3. Owner replies in WhatsApp, collects couple/event details and photos, handles payment **outside the app** (unchanged).
4. Owner creates the invitation in the existing admin, chooses the theme, uploads media, adds guests/CSV, previews (now through the real engine), publishes, and shares links (existing WhatsApp distribution status on guests already supports manual sending).
5. Optional later: owner grants restricted customer access (only after the future design in §15 is approved).

Optional low-cost extras (not required for MVP): a short "what to prepare" checklist on the contact page; a pre-filled message that includes the chosen theme slug. **No form backend, no email service, no stored leads** in MVP (a lead form would require a table, validation, spam protection and rate limiting — deferred).

---

## 15. Future Customer Registration, Approval, Ownership, and RLS Architecture (FUTURE — NOT MVP)

> The current schema **does not** safely support multiple customers: `is_admin()` is a global "has profile" check; every RLS policy and storage policy is "admin may do anything"; `invitations` has no owner; admin-facing services select across all invitations.

**Directional design [Recommendation]**

- **Identity/status**: extend `profiles` (or add `customer_profiles`) with `role` (`super_admin`/`customer`) and `account_status` (`pending_approval`/`active`/`suspended`). The existing profile row remains the super admin; existing record is backfilled as `super_admin`/`active`. Keep self sign-up disabled until approval workflow exists (today Auth sign-ups are disabled per `DATABASE.md`).
- **Ownership**: nullable `invitations.owner_id uuid references auth.users` (null/owner = super admin) — or a join table `invitation_members(invitation_id, user_id, role)` if co-managers are anticipated. Prefer the simple column first; decide at approval time.
- **Authorization functions**: keep `is_admin()` semantics but rename/clarify as `is_super_admin()` in a compatible migration; add `can_manage_invitation(uuid)` (super admin OR active owner). Child tables (couples, events, guests, rsvps, wishes, media, settings) authorize via their `invitation_id` → `can_manage_invitation`.
- **Restrictive policies**: today's `AS RESTRICTIVE` `is_admin()` gates must be **replaced**, not merely supplemented, or customers will be blocked; this is the highest-risk change and needs migration tests.
- **Column/operation limits for customers**: no publish unless owner approves? (decision), no theme creation, no delete of the invitation, no access to other invitations, no profile role changes. `set_invitation_publication_status` must check `can_manage_invitation` and, if customers may not publish, remain super-admin-only.
- **Storage**: policies keyed by the invitation folder UUID must check ownership, not only "invitation exists".
- **Server enforcement**: replace `requireAdmin()` usage with explicit `requireSuperAdmin()` / `requireInvitationAccess(id)` helpers; every server action re-verifies; UI hiding is never sufficient.
- **Revocation/reassignment**: set `account_status='suspended'` (immediate RLS denial) and reassignment by super admin updating `owner_id` (with audit note); existing sessions are denied on next request because checks are database-side.
- **Approval flow**: register (email+password via Supabase Auth) → `pending_approval` → can sign in but all policies deny writes and show a "waiting for approval" screen → super admin approves and assigns → customer sees only assigned invitations. Email confirmation/password reset/rate-limits and Supabase Auth email sending limits on the free tier **[Unverified]** must be reviewed before enabling.
- **Payment** remains independent of account status.
- **Compatibility**: all existing invitations keep owner = super admin; public RPCs unaffected.
- **Not prepared in MVP phases beyond documentation and decision points** (see Phase 2.F/2.G, which are documentation/design deliverables, not code).

---

## 16. Infrastructure, Performance, Accessibility, Free-Tier Risks

All provider limits below are **[Unverified]**: confirm current Vercel and Supabase free-plan quotas and **commercial-use terms** (Vercel Hobby plan terms in particular may restrict commercial use) before launch. Do not assume unlimited capacity, and do not treat plan upgrades as a prerequisite.

| Risk                                 | Detail                                                                                          | Mitigation (zero cost)                                                                                                                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proxy on every request               | `src/proxy.ts` calls `getClaims()` for all matched paths, including public/marketing/demo pages | Narrow matcher to `/admin/*` and `/api/admin/*` **only after verifying** public pages don't need session refresh (they use anon RPC). Requires owner decision; changes auth behavior surface, so test carefully |
| Function invocations / edge requests | Marketing + invitations on dynamic rendering consume quota                                      | Statically render marketing; invitations remain dynamic (data changes, tokens)                                                                                                                                  |
| Image optimization quota             | `next/image` transforms count against provider limits                                           | Pre-optimize theme assets; use plain `<img>`/static imports for bundled art where acceptable                                                                                                                    |
| Bandwidth                            | Large watercolor assets × many guests                                                           | Asset budgets; lazy load by scene; compress; avoid video                                                                                                                                                        |
| Supabase egress/storage              | Signed URLs fetch original uploads (gallery uses `unoptimized`)                                 | Existing 10 MiB cap; recommend client-side/admin-side resizing guidance; keep desktop variant already added                                                                                                     |
| Signed-URL signing per request       | Public page signs media on each render                                                          | Acceptable at small scale; consider caching signed URLs only after reviewing safety (AGENTS.md cautions on caching)                                                                                             |
| Supabase DB                          | RPC per invitation view                                                                         | Single RPC today; keep demo off the DB                                                                                                                                                                          |
| Auth emails (future)                 | Free-tier email limits                                                                          | Defer self-registration                                                                                                                                                                                         |
| Client bundle                        | Scene engine is client-heavy                                                                    | Load scene engine via dynamic import only for scene themes; landing themes don't pay for it                                                                                                                     |
| Accessibility                        | Motion, gestures, focus, contrast over watercolor art                                           | Reduced motion policy, text-over-art contrast checks, keyboard parity, Arabic text legibility                                                                                                                   |
| Security headers                     | `next.config.ts` has none                                                                       | Out of this roadmap's scope except CSP considerations if external fonts/audio used; note AGENTS.md calls for headers                                                                                            |
| Metadata/SEO                         | No `generateMetadata` on invitations                                                            | Add in Phase 1.F verification or separate approved task (decision)                                                                                                                                              |

---

## 17. Documentation and Antigravity Instruction Audit

**Findings from inspection**

- `AGENTS.md` is workspace rule content the Antigravity agent loads automatically (it is in the active rule set) — so it is already the effective canonical instruction file; a separate Antigravity file is not needed. I did not find or verify any Antigravity-specific project instruction filename in the repo; none is invented here.
- `.github/copilot-instructions.md` (50 lines) is a thin summary that points to `AGENTS.md` and duplicates several rules (stack discipline, restrictions, workflow). It is harmless but a duplication risk. It includes "run linting/type checks/tests" and "present plan before substantial changes" which overlap `AGENTS.md` §20.
- `AGENTS.md` assumptions to review: required test stack not installed; "Cloudflare Workers/OpenNext may be evaluated" while the project actually deploys to Vercel; the project structure sample lists only `(public)/invitation/[slug]/page.tsx` and no marketing/guest route; the database section lists 10 tables and says orders are not implemented (still true); statements "no customer dashboard/auth" are accurate for MVP but need a labeled **future** section; no mention of engines or custom themes; docs list (`ARCHITECTURE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `ENVIRONMENT.md`, `DEVELOPMENT.md`) — their existence was **not verified in this task** (root listing showed only `AGENTS.md`, `DATABASE.md`, `README.md` as Markdown files; the others appear absent).
- `DATABASE.md` is detailed and mostly accurate, but drift exists: it doesn't describe `20261208213000_invitation_audio_storage.sql` or `20261209142500_media_desktop_variant.sql` (desktop variant column, replaced RPC); line ~235 says the repo "is not linked to a Supabase Cloud project" while `supabase/.temp/linked-project.json` exists (needs owner confirmation of actual cloud state); line ~328 says the app "does not consume these values yet" which is false; `DATABASE.md` doesn't mention the service-role use for public signed URLs (`src/lib/supabase/admin.ts`, `SUPABASE_SERVICE_ROLE_KEY`); documented behavior of RSVP visibility conflicts with the latest RPC (§11).

| Document                                                                                               | Current role                                        | Findings                                                                                                                                                                                                                                                        | Recommended action                                                                                                                                                                                                                                      | When                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                                                                            | Canonical project rules; auto-loaded by Antigravity | Accurate core (stack, security, single-admin). Missing two-engine/custom-theme rules, marketing site, contact-first MVP, route inventory; references planned-but-absent tooling and docs; Cloudflare note vs actual Vercel; no "future customer access" section | Targeted update: add Theme Engines & Custom Theme Ownership section; add public marketing site section; add clearly labeled _Future (not implemented)_ customer-access section; refresh structure/test-tool status; keep single-admin MVP language      | **Required before Phase 1 implementation** (engine/ownership rules); marketing/contact additions **required before Phase 2 implementation**; future customer section **deferred until future customer access is approved** (a short pointer only is needed earlier) |
| `.github/copilot-instructions.md`                                                                      | Legacy Copilot instructions duplicating `AGENTS.md` | Redundant; risk of divergence; not active workflow                                                                                                                                                                                                              | Keep as a **legacy pointer**: 5–10 lines stating Antigravity is primary and `AGENTS.md` is canonical; remove duplicated rules; do not delete (Copilot users/tools may still read it)                                                                    | **Required before Phase 1 implementation** (low effort, avoids contradictions)                                                                                                                                                                                      |
| Antigravity instruction file                                                                           | n/a (none found)                                    | `AGENTS.md` already serves the role; adding a second rulebook invites duplication                                                                                                                                                                               | **Not necessary.** If procedural Antigravity skills/workflows are added later, store them separately, reference `AGENTS.md` for rules, and never restate architecture constraints                                                                       | Not necessary                                                                                                                                                                                                                                                       |
| `DATABASE.md`                                                                                          | DB reference + local dev guide                      | Drift listed above; future fields not documented (correctly)                                                                                                                                                                                                    | Refresh to match all 9 migrations; separate "Current schema" from a short "Proposed/future (not implemented)" appendix pointing to this plan; fix stale statements; document service-role signed-URL usage and the RSVP RPC behavior after the decision | Refresh **required before Phase 1 implementation** (accuracy baseline); theme-identity facts section **required before Phase 1 if DB columns are chosen**, otherwise none; customer-ownership/RLS content **deferred until future customer access is approved**     |
| `README.md`, planned `ARCHITECTURE.md`/`SECURITY.md`/`DEPLOYMENT.md`/`ENVIRONMENT.md`/`DEVELOPMENT.md` | Not inspected / apparently absent                   | Out of scope here; `AGENTS.md` demands them                                                                                                                                                                                                                     | Owner decision whether to create them; at minimum document engine architecture after Phase 1 and deployment/env after Phase 2                                                                                                                           | Required after Phase 1 completion (architecture); Required before Phase 2 launch (deployment/env/contact config)                                                                                                                                                    |

**Ownership model [Recommendation]:** `AGENTS.md` = rules/constraints (what and why must hold); `DATABASE.md` = schema facts; `docs/planning/*` = frozen decisions and roadmaps; future `ARCHITECTURE.md` = how the code is organized now; Copilot file = pointer only. Each fact has one home.

---

## 18. Phase 1 — Theme Architecture & System Separation

**Consolidation note:** the requested "current architecture audit and target design" subphase is **already satisfied by §2–§10 of this document** and is not repeated as implementation work. Phase 1 therefore has six implementation subphases (1.A–1.F). Seeding the Watercolor Voyage theme row is included in 1.E.

### 1.A — Docs baseline & instruction alignment (prerequisite)

1. **Objective:** Give agents accurate instructions before changing architecture.
2. **Scope:** Update `AGENTS.md` (engine and ownership rules), reduce Copilot file to a pointer, refresh `DATABASE.md` facts.
3. **Affected files:** `AGENTS.md`, `.github/copilot-instructions.md`, `DATABASE.md`.
4. **Dependencies:** Owner approval of this plan; decision on §11 RPC regression documentation.
5. **Compatibility/security:** Docs only; do not weaken security statements.
6. **Completion criteria:** Each doc matches code/migrations on review; no contradictory rules; owner sign-off.
7. **Complexity:** Small.

### 1.B — Theme identity, manifest contracts, engine resolution

1. **Objective:** Make engine and tier explicit and validated without schema changes.
2. **Scope:** Manifest types + Zod schemas; registry for the three free themes (`engine: "landing"`) and a stub for Watercolor Voyage; `resolveEngine(slug)`; consistency check (every active theme has a manifest); admin theme cards show tier/engine badge (read-only).
3. **Affected files:** new `src/features/themes/manifests/*`, `engines/resolve-engine.ts`; edit `theme-schema.ts`/`types.ts` (additive), `theme-selection.tsx` (badge only).
4. **Dependencies:** 1.A.
5. **Compat/security:** No DB change; unknown slug keeps current `generic` landing fallback; no behavior change for existing invitations.
6. **Completion:** Type check/lint pass (run in implementation task); unit tests (if test tooling approved) for manifest validation; the three themes resolve to `landing`; manual check admin theme picker unchanged except badges.
7. **Complexity:** Small–Medium.

### 1.C — Landing/scene engine separation (dispatcher + landing wrapper + preview)

1. **Objective:** Introduce the dispatcher and route all consumers (public, guest, admin preview) through it, keeping landing output identical.
2. **Scope:** `InvitationExperience` dispatcher with `mode`; landing engine wraps existing `PublicInvitationExperience`/`PublicInvitationRenderer` unchanged; admin preview switched to the dispatcher in `admin-preview` mode (contained, no body scroll lock, inert slots); extract shared audio logic only if needed for 1.D; scene engine placeholder renders a "not available" state.
3. **Affected files:** `public-invitation-page.tsx`, `preview/page.tsx`, new `engines/*`; minimal touch of `public-invitation-experience.tsx` (mode awareness).
4. **Dependencies:** 1.B.
5. **Compat/security:** Pixel/behavior parity for three themes on public + guest routes; token and RPC flow untouched; preview still admin-gated; RSVP/Wishes unchanged. **Risk:** preview now shows cover/audio — decide whether preview skips the cover (§21).
6. **Completion:** Before/after screenshots at mobile/desktop for each theme (public, guest link, preview); RSVP/wish submission smoke test; lint/type check/build.
7. **Complexity:** Medium–Large (touches the central render path and preview).

### 1.D — Motion registry, transition config, scene host & navigation

1. **Objective:** Build the reusable scene engine core.
2. **Scope:** Transition registry (`fade`, `wipe` initially), param schemas, sequence runner, `SceneHost` (wheel/swipe/keys/buttons, transition lock, a11y, reduced-motion), scene filtering by settings, cleanup; a developer-only test manifest/fixture scene set to validate.
3. **Affected files:** new `engines/scene/**`, `manifests` schemas; small CSS additions (prefer a scoped CSS module/file over growing `globals.css` — approval item).
4. **Dependencies:** 1.C.
5. **Compat/security:** No data fetching or DB changes; no new dependencies; no code from data; landing themes unaffected (dynamic import so landing bundle isn't increased).
6. **Completion:** Navigation works by wheel/swipe/keyboard/buttons; reduced-motion verified; no listener/animation leaks on unmount (manual + dev checks); RSVP form usable by keyboard inside a scene.
7. **Complexity:** Large (interaction design, a11y, lifecycle).

### 1.E — Static asset architecture & Watercolor Voyage shell

1. **Objective:** Establish asset conventions and the first custom theme skeleton.
2. **Scope:** `public/themes/<slug>/` structure, asset manifest with license fields, loader helpers (preload active+next), proxy matcher adjustment for new extensions if needed, Watercolor Voyage manifest + `themes` row seed (owner-approved SQL/seed), placeholder art only (assets supplied/approved by owner; none generated here).
3. **Affected files:** `public/themes/watercolor-voyage/*`, new custom theme folder, `supabase/seed.sql` (additive insert) or a documented manual insert, possibly `src/proxy.ts` matcher, possibly `next.config.ts` (cache headers).
4. **Dependencies:** 1.D; owner-supplied/licensed assets.
5. **Compat/security:** Public static files only; no customer data; seed uses `ON CONFLICT DO NOTHING`; theme initially `is_active=false` until ready.
6. **Completion:** Asset license inventory complete; budget measurement recorded; theme appears in admin only when activated.
7. **Complexity:** Medium.

### 1.F — Watercolor Voyage implementation, verification & release readiness

1. **Objective:** Deliver the theme and prove no regressions.
2. **Scope:** Scene components (cover/envelope, opening verse/prayer, couple, events/countdown, gallery, gift, RSVP, wishes, closing), approved sacred text, transitions via registry, empty-state handling; metadata for invitation pages (if approved); accessibility/performance/regression pass; activate the theme.
3. **Affected files:** `custom/watercolor-voyage/**`, `manifests/custom/watercolor-voyage.ts`, public invitation routes (metadata, if approved).
4. **Dependencies:** 1.E; owner-approved scene list and verified religious text.
5. **Compat/security:** RSVP/Wishes via existing slots; media only via existing signed URLs; verses reviewed for accuracy; free themes untouched.
6. **Completion:** Checklist: all settings combinations render correct scenes; mobile + desktop; reduced motion; keyboard-only; slow-network budget; admin preview shows the theme; regression tests for three free themes; owner proofreads sacred text.
7. **Complexity:** Large.

---

## 19. Phase 2 — Weddinc Product Design & Experience

Phase 2 is independent of Phase 1 up to 2.D (marketing shell needs no engine); 2.C's **live demos of Watercolor Voyage** need Phase 1 complete, while demos of the free themes need 1.C only.

### 2.A — Positioning, information architecture, customer journey (content design)

1. **Objective:** Agree on positioning, sitemap and copy structure before building.
2. **Scope:** Brand positioning statement, tone, final route list, CTA copy, FAQ topics, contact message template, what claims are allowed (verified facts only). Output is a short approved spec (can be an addendum doc by owner/agent).
3. **Affected files:** none in code (a new planning/content doc, separately approved).
4. **Dependencies:** This plan approved.
5. **Compat/security:** No invented testimonials/prices/guarantees; owner supplies contact number.
6. **Completion:** Owner approves sitemap, copy, and CTA flow.
7. **Complexity:** Small.

### 2.B — Marketing site foundation & navigation

1. **Objective:** Create the public site shell separate from admin and invitations.
2. **Scope:** `(marketing)` route group + layout (header, footer, secondary Sign-in link), replace `/` redirect with home page skeleton, metadata, not-found, base design tokens/fonts for marketing, proxy matcher scoping decision.
3. **Affected files:** `src/app/page.tsx` (replaced/moved into group), new `src/app/(marketing)/**`, new `src/components/marketing/**`, possibly `src/proxy.ts`, `globals.css` or scoped styles.
4. **Dependencies:** 2.A. **Not** dependent on Phase 1.
5. **Compat/security:** `/admin`, `/admin/login`, `/invitation/*` unchanged; no data access; confirm `/` redirect removal doesn't break owner bookmarks (login link retained).
6. **Completion:** Pages build; nav works mobile/desktop; admin routes and login still work; lint/type/build.
7. **Complexity:** Medium.

### 2.C — Theme showcase & isolated demo experience

1. **Objective:** Let visitors browse and preview themes safely.
2. **Scope:** `/themes`, `/themes/[slug]`, `/demo/[slug]`; static fixtures; demo-mode slots (non-persisting); device preview toggle; free/custom labeling from manifests; noindex on demos.
3. **Affected files:** new `src/app/(marketing)/themes/**`, `demo/**`, `src/features/marketing/**` (fixtures, theme card), uses dispatcher from Phase 1.
4. **Dependencies:** 2.B; Phase 1.C (dispatcher) for free-theme demos; Phase 1.F for Watercolor Voyage demo. Theme **cards/detail pages without live demo** can ship earlier using static preview images.
5. **Compat/security:** Zero Supabase calls, zero tokens/guests/customer media/actions; demo slots must not import server actions; verify via code review + network inspection.
6. **Completion:** Demo works logged-out and logged-in without changing behavior; confirm no requests to Supabase RPC/storage from demo pages; mobile/desktop checks.
7. **Complexity:** Medium–Large.

### 2.D — Features, how-it-works, FAQ, contact flow

1. **Objective:** Explain the service and convert visitors.
2. **Scope:** Features (verified capabilities), ordering steps, FAQ, contact page/CTA with `wa.me` deep link and theme-aware message; accessible, no form backend.
3. **Affected files:** `src/app/(marketing)/**`, `src/features/marketing/content/**`, env config for contact number (`NEXT_PUBLIC_…` is public — acceptable for a phone number if the owner agrees it is public).
4. **Dependencies:** 2.B (content from 2.A).
5. **Compat/security:** No collection of personal data in-app; WhatsApp link opens externally; no tracking added without approval.
6. **Completion:** Link opens WhatsApp with expected message on mobile + desktop; content reviewed by owner for factual accuracy.
7. **Complexity:** Small–Medium.

### 2.E — Contact-first MVP operational workflow & launch readiness

1. **Objective:** Define and document the owner-side process and verify launch constraints.
2. **Scope:** Owner checklist (request intake → provisioning → publish → share), template messages, verification of Vercel/Supabase commercial-use terms and quotas, SEO/social metadata for marketing, environment/deployment documentation updates.
3. **Affected files:** documentation (`docs/…` or `DEPLOYMENT.md`/`ENVIRONMENT.md` if approved), marketing metadata.
4. **Dependencies:** 2.B–2.D.
5. **Compat/security:** No new data stores; terms check recorded as **[Unverified → verified]**.
6. **Completion:** Owner can run an order end to end using the checklist; terms/limits reviewed and recorded.
7. **Complexity:** Small.

### 2.F — Future customer registration & approval — design only

1. **Objective:** Produce an approved design so the future build is safe.
2. **Scope:** Decision document covering account status model, registration UX, approval screens, email/rate-limit concerns, abuse prevention. **No code or migrations.**
3. **Affected files:** new doc only (separately approved).
4. **Dependencies:** Owner decides to pursue customer access; 2.E done.
5. **Compat/security:** Self-signup remains disabled in Supabase until implemented.
6. **Completion:** Owner approval of the design doc.
7. **Complexity:** Small.

### 2.G — Future invitation ownership, authorization & RLS preparation — design only

1. **Objective:** Specify the migration path from single-admin to owner-scoped access.
2. **Scope:** Schema/RLS/storage/server-helper design per §15, a migration plan with test cases (positive/negative RLS tests), rollback strategy, impact list on every admin service. **No implementation.**
3. **Affected files:** new doc only.
4. **Dependencies:** 2.F; Phase 1 complete (no overlapping DB work).
5. **Compat/security:** Must preserve current admin data and policies until the approved migration ships.
6. **Completion:** Owner approval; review checklist covers each table, bucket policy, RPC, and server action.
7. **Complexity:** Medium (analysis-heavy, no code).

---

## 20. Dependency Map, Execution Order, Scope Classification

### 20.1 Dependencies

- **Phase 1:** 1.A → 1.B → 1.C → 1.D → 1.E → 1.F (strictly sequential; 1.E can start asset conventions in parallel with late 1.D).
- **Phase 2:** 2.A → 2.B → (2.C, 2.D) → 2.E; 2.F → 2.G are design-only and optional.
- **Cross-phase:**
  - Independent of Phase 1: 2.A, 2.B, 2.D, 2.E, 2.F, 2.G, and theme cards/detail pages (static images) of 2.C.
  - Needs Phase 1.C: live demos of the three free themes via the dispatcher.
  - Needs Phase 1.F: Watercolor Voyage live demo and its "custom" showcase content.

### 20.2 Recommended execution order (lowest risk first)

1. 1.A (docs) → 2. 1.B (manifests, no behavior change) → 3. 1.C (dispatcher + preview; highest regression risk, do alone with screenshots) → 4. 2.A (content) in parallel with 1.D if the owner prefers → 5. 1.D → 6. 2.B → 7. 2.D → 8. 1.E → 9. 2.C for free themes → 10. 1.F → 11. 2.C custom demo → 12. 2.E → 13. 2.F/2.G only if customer access is approved.

Keep each subphase as its own reviewable task; the implementing agent should read only the files listed for that subphase plus the Next.js docs relevant to it, rather than re-exploring the repo.

### 20.3 Scope classification

| Capability                                                                  | Classification                              |
| --------------------------------------------------------------------------- | ------------------------------------------- |
| Docs alignment (AGENTS, Copilot pointer, DATABASE refresh)                  | Phase 1 implementation                      |
| Manifest registry, engine resolution, dispatcher, preview fix               | Phase 1 implementation                      |
| Scene engine, motion registry, navigation                                   | Phase 1 implementation                      |
| Static theme asset structure                                                | Phase 1 implementation                      |
| Watercolor Voyage                                                           | Phase 1 implementation                      |
| Marketing site, theme showcase, demos, FAQ, contact via WhatsApp            | Phase 2 MVP implementation                  |
| Owner operational checklist, launch terms verification                      | Phase 2 MVP implementation                  |
| Customer registration/approval design; ownership/RLS design docs            | Future enhancement (design only in Phase 2) |
| Customer registration, workspace, ownership migration                       | Future enhancement                          |
| Lead capture form/DB table, analytics                                       | Future enhancement                          |
| `themes.engine/tier` DB columns                                             | Future enhancement (only if needed)         |
| Payments, subscriptions, multi-tenant SaaS, theme builder, in-DB theme code | Deferred / not currently recommended        |
| Paid services (assets, animation platforms, hosting upgrades)               | Deferred / not currently recommended        |

---

## 21. Decisions Requiring Owner Approval

1. Approve zero-migration theme identity (manifests keyed by slug) vs adding `themes.engine/tier` columns now.
2. Approve the engine dispatcher + moving Admin Preview onto it (and whether preview shows the cover/audio or skips them).
3. Fallback behavior when a scene theme's manifest/renderer fails validation in public.
4. Watercolor Voyage final scene list, scene order and how settings toggles map to scenes.
5. **Source and exact text** of Quranic verses and prayers (Arabic + translation + citation); who proofreads; Arabic font choice and its license.
6. Asset sourcing (self-created/original vs third-party) and the license recording process; per-theme asset budget.
7. Whether to use `next/image` for bundled art or pre-optimized static files (quota check).
8. Whether to fix the `get_public_invitation` RSVP/`show_rsvp` regression now (small additive migration) and how to document it.
9. Narrowing `src/proxy.ts` matcher for marketing/demo/static routes (auth-session refresh impact).
10. Marketing site: sitemap, brand voice, whether prices are shown (only if supplied), which FAQ answers are accurate.
11. WhatsApp number and message template (public in the client bundle).
12. Demo design: fixture couple/photos, device-frame method (container vs iframe), noindex, audio in demos.
13. Whether to add `generateMetadata`/social previews for invitations in Phase 1.F or a separate task.
14. Scene URL/hash deep-linking.
15. Where to put scene styles (scoped CSS vs `globals.css`) and whether to add `next.config.ts` headers (cache/security).
16. Timing for refreshing `DATABASE.md`/`AGENTS.md` and whether to create the other docs `AGENTS.md` lists (`ARCHITECTURE.md`, etc.).
17. Whether/when to pursue customer access at all; if yes, the policy on whether customers may publish.
18. Verification of Vercel/Supabase free-plan limits and commercial-use terms before public launch.
19. Test tooling: `AGENTS.md` requires Vitest/RTL/Playwright but none are installed — approve adding them (dependency change) or accept manual verification for this roadmap.

---

## 22. Items Explicitly Out of Scope for Now

- Drag-and-drop theme builder or admin-authored themes.
- Storing executable code, React components, or unrestricted animation instructions in Supabase.
- Redesigning the three existing free themes.
- Customer self-registration, customer dashboards, multi-tenancy, ownership migrations (design docs only).
- Payments, billing, subscriptions, invoicing, or any paid integration.
- Paid asset platforms, animation services, hosting plan upgrades or new infrastructure.
- Lead-capture forms/databases, email services, analytics.
- Generating or downloading assets, or adding dependencies, during planning.
- Mixing landing and scene engines inside one invitation.
- Invented testimonials, prices, statistics, guarantees, or religious text.

_End of frozen planning document._
