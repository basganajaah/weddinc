# Weddinc

**A wedding invitation management platform built to create, manage, and share personalized digital wedding invitations.**

Weddinc is a web-based application designed to simplify the process of managing digital wedding invitations. It provides a centralized admin workspace for creating invitations, managing guest lists, customizing themes, and handling guest interactions through personalized invitation links.

The public invitation experience is designed around immersive layouts, responsive presentation, and three distinct visual themes.

## Features

### Invitation Management

- Create, edit, and manage wedding invitations.
- Manage invitation details and couple information.
- Configure invitation themes and content sections.
- Control invitation publishing status.
- Generate public invitation links using unique slugs.

### Theme & Public Invitation Experience

- Three built-in themes:
  - **Modern Minimal** — clean, editorial, and contemporary.
  - **Classic Elegance** — formal, refined, and ornamental.
  - **Botanical Romance** — organic, natural, and romantic.
- Responsive invitation layouts for desktop and mobile.
- Immersive photo presentation with ambient imagery.
- Invitation opening experience and subtle reveal effects.
- Background audio support.
- Image gallery with lightbox navigation.
- Countdown and event information.
- Digital gift information and account-copy interaction.

### Guest Management

- Manage guests for each invitation.
- Generate personalized guest invitation links.
- Track guest RSVP responses.
- Store guest WhatsApp contact information and distribution status.

### RSVP & Wishes

- Guests can submit RSVP responses through personalized links.
- Support for attending, not attending, and uncertain responses.
- Support for attendee counts.
- Guests can submit wedding wishes.
- Wishes require admin moderation before appearing publicly.

### Media Management

- Upload and manage invitation images.
- Support JPEG, PNG, and WebP formats.
- Image previews and gallery presentation.
- Private Supabase Storage integration with controlled public access.

### Administration & Security

- Single-admin application model.
- Supabase Auth integration.
- Database-level Row Level Security (RLS).
- Server-side validation and controlled database operations.
- Invitation-scoped guest access.
- Rate-limited public RSVP and wishes submissions.

## Tech Stack

| Category           | Technology              |
| ------------------ | ----------------------- |
| Framework          | Next.js 16 (App Router) |
| UI Library         | React 19                |
| Language           | TypeScript              |
| Styling            | Tailwind CSS 4          |
| Backend & Database | Supabase                |
| Authentication     | Supabase Auth           |
| Storage            | Supabase Storage        |
| Validation         | Zod                     |
| Icons              | Lucide React            |
| Package Manager    | pnpm                    |

## Getting Started

### Prerequisites

- Node.js 20.9 or later
- pnpm 12.18.0
- Docker Desktop (for local Supabase development)

### 1. Clone the repository

```bash
git clone https://github.com/basganajaah/weddinc.git
cd weddinc
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Configure the required Supabase project credentials in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Use the appropriate credentials for your local or hosted Supabase project. Never expose a Supabase secret or service-role key through a `NEXT_PUBLIC_` variable or commit credentials to the repository.

### 4. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command                    | Description                  |
| -------------------------- | ---------------------------- |
| `pnpm dev`               | Start the development server |
| `pnpm build`             | Create a production build    |
| `pnpm start`             | Start the production server  |
| `pnpm lint`              | Run ESLint                   |
| `pnpm exec tsc --noEmit` | Run TypeScript type checking |

## Database & Local Development

Weddinc uses Supabase PostgreSQL with SQL migrations as the source of truth for its database schema.

The database includes:

- Admin profiles and theme definitions.
- Invitations and couple information.
- Events and guest records.
- RSVP responses and wedding wishes.
- Invitation settings and media metadata.

For database structure, relationships, access policies, local development instructions, and migration guidance, see [DATABASE.md](./DATABASE.md).

To start the local Supabase stack:

```bash
pnpm exec supabase start
```

To inspect local service status:

```bash
pnpm exec supabase status
```

To stop the local services:

```bash
pnpm exec supabase stop
```

**Important:** Review the migration history and target Supabase project before applying migrations to a hosted environment. Never run destructive database commands against production data without an explicit backup and migration plan.

## Project Structure

```text
Directory structure:
└── weddinc/
    ├── AGENTS.md
    ├── DATABASE.md
    ├── eslint.config.mjs
    ├── next.config.ts
    ├── package.json
    ├── pnpm-lock.yaml
    ├── pnpm-workspace.yaml
    ├── postcss.config.mjs
    ├── public/
    │   ├── file.svg
    │   ├── globe.svg
    │   ├── next.svg
    │   ├── vercel.svg
    │   ├── weddinc-logo.svg
    │   ├── weddinc-mark-light.svg
    │   ├── weddinc-mark.svg
    │   └── window.svg
    ├── README.md
    ├── src/
    │   ├── app/
    │   │   ├── (admin)/
    │   │   │   └── admin/
    │   │   │       ├── invitations/
    │   │   │       │   ├── new/
    │   │   │       │   │   ├── loading.tsx
    │   │   │       │   │   └── page.tsx
    │   │   │       │   └── [id]/
    │   │   │       │       ├── edit/
    │   │   │       │       │   ├── loading.tsx
    │   │   │       │       │   └── page.tsx
    │   │   │       │       ├── events/
    │   │   │       │       │   ├── loading.tsx
    │   │   │       │       │   ├── new/
    │   │   │       │       │   │   └── page.tsx
    │   │   │       │       │   ├── page.tsx
    │   │   │       │       │   └── [eventId]/
    │   │   │       │       │       └── edit/
    │   │   │       │       │           └── page.tsx
    │   │   │       │       ├── guests/
    │   │   │       │       │   ├── loading.tsx
    │   │   │       │       │   ├── new/
    │   │   │       │       │   │   └── page.tsx
    │   │   │       │       │   ├── page.tsx
    │   │   │       │       │   └── [guestId]/
    │   │   │       │       │       └── edit/
    │   │   │       │       │           └── page.tsx
    │   │   │       │       ├── media/
    │   │   │       │       │   └── page.tsx
    │   │   │       │       ├── preview/
    │   │   │       │       │   └── page.tsx
    │   │   │       │       ├── rsvps/
    │   │   │       │       │   ├── loading.tsx
    │   │   │       │       │   └── page.tsx
    │   │   │       │       └── wishes/
    │   │   │       │           └── page.tsx
    │   │   │       ├── layout.tsx
    │   │   │       ├── loading.tsx
    │   │   │       └── page.tsx
    │   │   ├── (auth)/
    │   │   │   └── admin/
    │   │   │       └── login/
    │   │   │           └── page.tsx
    │   │   ├── (public)/
    │   │   │   ├── invitation/
    │   │   │   │   └── [slug]/
    │   │   │   │       ├── guest/
    │   │   │   │       │   └── [token]/
    │   │   │   │       │       └── page.tsx
    │   │   │   │       └── page.tsx
    │   │   │   ├── layout.tsx
    │   │   │   └── theme-check/
    │   │   ├── api/
    │   │   │   └── admin/
    │   │   │       └── invitations/
    │   │   │           └── [id]/
    │   │   │               ├── audio/
    │   │   │               │   └── route.ts
    │   │   │               └── media/
    │   │   │                   └── route.ts
    │   │   ├── globals.css
    │   │   ├── icon.svg
    │   │   ├── layout.tsx
    │   │   └── page.tsx
    │   ├── components/
    │   │   └── admin/
    │   │       ├── admin-confirm-dialog.tsx
    │   │       ├── admin-form-field.tsx
    │   │       ├── admin-select.tsx
    │   │       ├── local-date-time-picker.tsx
    │   │       ├── one-time-notice.tsx
    │   │       └── theme-switcher.tsx
    │   ├── features/
    │   │   ├── auth/
    │   │   │   ├── actions.ts
    │   │   │   ├── authorization.ts
    │   │   │   ├── components/
    │   │   │   │   ├── login-form.tsx
    │   │   │   │   └── logout-button.tsx
    │   │   │   └── types.ts
    │   │   ├── couples/
    │   │   │   ├── actions.ts
    │   │   │   ├── components/
    │   │   │   │   └── couple-form.tsx
    │   │   │   ├── schemas/
    │   │   │   │   └── couple-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── couples.ts
    │   │   │   └── types.ts
    │   │   ├── dashboard/
    │   │   │   └── services/
    │   │   │       └── dashboard-statistics.ts
    │   │   ├── events/
    │   │   │   ├── actions.ts
    │   │   │   ├── components/
    │   │   │   │   ├── event-form.tsx
    │   │   │   │   └── event-list.tsx
    │   │   │   ├── schemas/
    │   │   │   │   └── event-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── events.ts
    │   │   │   └── types.ts
    │   │   ├── guests/
    │   │   │   ├── actions.ts
    │   │   │   ├── components/
    │   │   │   │   ├── guest-distribution-controls.tsx
    │   │   │   │   ├── guest-form.tsx
    │   │   │   │   ├── guest-list.tsx
    │   │   │   │   └── guest-personalized-link-control.tsx
    │   │   │   ├── personalized-guest-link.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── guest-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── guests.ts
    │   │   │   └── types.ts
    │   │   ├── invitations/
    │   │   │   ├── actions.ts
    │   │   │   ├── components/
    │   │   │   │   ├── invitation-form.tsx
    │   │   │   │   ├── invitation-list.tsx
    │   │   │   │   ├── invitation-settings-form.tsx
    │   │   │   │   └── publication-controls.tsx
    │   │   │   ├── content-actions.ts
    │   │   │   ├── publication-actions.ts
    │   │   │   ├── schemas/
    │   │   │   │   ├── invitation-schema.ts
    │   │   │   │   └── settings-schema.ts
    │   │   │   ├── services/
    │   │   │   │   ├── invitation-content.ts
    │   │   │   │   ├── invitation-preview.ts
    │   │   │   │   ├── invitations.ts
    │   │   │   │   ├── publication-readiness.ts
    │   │   │   │   ├── revalidation.ts
    │   │   │   │   └── settings.ts
    │   │   │   └── types.ts
    │   │   ├── media/
    │   │   │   ├── actions.ts
    │   │   │   ├── components/
    │   │   │   │   ├── image-crop-dialog.tsx
    │   │   │   │   └── invitation-media-manager.tsx
    │   │   │   ├── schemas/
    │   │   │   │   ├── audio-schema.ts
    │   │   │   │   └── media-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── media.ts
    │   │   │   └── types.ts
    │   │   ├── public-invitations/
    │   │   │   ├── components/
    │   │   │   │   ├── copy-account-button.tsx
    │   │   │   │   ├── invitation-ambient-stage.tsx
    │   │   │   │   ├── invitation-audio-player.tsx
    │   │   │   │   ├── invitation-gallery.tsx
    │   │   │   │   ├── invitation-reveal.tsx
    │   │   │   │   ├── invitation-section.tsx
    │   │   │   │   ├── public-countdown.tsx
    │   │   │   │   ├── public-invitation-experience.tsx
    │   │   │   │   ├── public-invitation-page.tsx
    │   │   │   │   ├── public-invitation-renderer.tsx
    │   │   │   │   └── theme-ornaments.tsx
    │   │   │   ├── schemas/
    │   │   │   │   └── public-invitation-schema.ts
    │   │   │   └── services/
    │   │   │       └── public-invitations.ts
    │   │   ├── rsvps/
    │   │   │   ├── components/
    │   │   │   │   ├── public-rsvp-form.tsx
    │   │   │   │   └── rsvp-list.tsx
    │   │   │   ├── public-actions.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── public-rsvp-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── rsvps.ts
    │   │   │   └── types.ts
    │   │   ├── themes/
    │   │   │   ├── components/
    │   │   │   │   └── theme-selection.tsx
    │   │   │   ├── renderers/
    │   │   │   │   └── registry.tsx
    │   │   │   ├── schemas/
    │   │   │   │   └── theme-schema.ts
    │   │   │   ├── services/
    │   │   │   │   └── themes.ts
    │   │   │   └── types.ts
    │   │   └── wishes/
    │   │       ├── admin-actions.ts
    │   │       ├── components/
    │   │       │   ├── public-wish-form.tsx
    │   │       │   ├── public-wishes.tsx
    │   │       │   ├── wish-moderation-control.tsx
    │   │       │   └── wish-moderation-list.tsx
    │   │       ├── public-actions.ts
    │   │       ├── schemas/
    │   │       │   └── wish-schema.ts
    │   │       ├── services/
    │   │       │   └── wishes.ts
    │   │       └── types.ts
    │   ├── lib/
    │   │   └── supabase/
    │   │       ├── browser.ts
    │   │       ├── config.ts
    │   │       ├── server.ts
    │   │       └── update-session.ts
    │   └── proxy.ts
    ├── supabase/
    │   ├── config.jsonc
    │   ├── migrations/
    │   │   ├── 20261208143000_initial_schema.sql
    │   │   ├── 20261208194500_add_guest_whatsapp_distribution.sql
    │   │   ├── 20261208203500_public_invitation_access_rpc.sql
    │   │   ├── 20261208205200_restrict_invitation_publication_status.sql
    │   │   ├── 20261208211500_invitation_media_storage.sql
    │   │   ├── 20261208213000_invitation_audio_storage.sql
    │   │   ├── 20261208233400_phase_4d_rsvp_wishes.sql
    │   │   ├── 20261208233500_fix_public_guest_rsvp_payload.sql
    │   │   └── 20261209142500_media_desktop_variant.sql
    │   ├── seed.sql
    │   └── snippets/
    └── tsconfig.json
```

## Security Notes

- Admin access is controlled through Supabase Auth and the admin profile allowlist.
- Application tables use Row Level Security.
- Public invitation access is restricted to published invitations.
- Personalized guest tokens are used for guest-specific access.
- RSVP and wishes submissions use controlled server-side database operations.
- Guest wishes are moderated before public display.
- Supabase Storage uses controlled access to invitation media.

Review [DATABASE.md](./DATABASE.md) before configuring or deploying a hosted database.

## Project Status

Weddinc has completed its core application development, including invitation management, theme rendering, guest management, RSVP, wishes, and media handling.

Production infrastructure, hosted database readiness, deployment, and launch verification are handled separately from local development.

## License

No open-source license has been specified yet. All rights reserved unless a license is added to this repositor

# Weddinc

Weddinc is a single-admin application for managing wedding invitations. The
project is built with Next.js App Router, React, TypeScript, Tailwind CSS 4, and
Supabase PostgreSQL. The initial database schema and RLS policies are defined
as a migration; application integration and invitation-management features
will be added in later phases.

## Requirements

- Node.js 20.9 or later
- pnpm 12.18.0

## Getting started

Install the dependencies:

```powershell
pnpm install
```

Create a local environment file from the safe template:

```powershell
Copy-Item .env.example .env.local
```

Supabase browser and server client helpers are available under
`src/lib/supabase`. The Next.js 16 Proxy refreshes Auth sessions on matched
requests; it does not authorize or redirect routes. Set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`; the publishable key is
designed for public clients. Never put a secret/service-role key in a
`NEXT_PUBLIC_` variable or commit real credentials.

The admin login and logout flow uses Supabase Auth. Admin access is determined
by the presence of the authenticated user's row in `public.profiles`; no admin
account is created automatically. Invitation and database management features
are not implemented yet.

Start the development server:

```powershell
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The root path redirects to
the admin workspace scaffold at `/admin`.

## Available commands

| Command        | Purpose                      |
| -------------- | ---------------------------- |
| `pnpm dev`   | Start the development server |
| `pnpm lint`  | Run ESLint                   |
| `pnpm build` | Create a production build    |
| `pnpm start` | Serve a production build     |

## Foundation notes

- Tailwind CSS 4 is integrated through PostCSS.
- Admin appearance supports Light, Dark, and System modes. Light is the
  initial default; the selected mode is persisted in browser storage.
- Public invitation styles use separate design tokens and do not inherit the
  admin color palette.
- The database schema and access model are documented in
  [DATABASE.md](./DATABASE.md). Its migration is applied only to the local
  Supabase development stack; no hosted Supabase project has been migrated.
- The admin route is not authenticated yet. Do not use it to manage sensitive
  data or deploy it as a production dashboard until authentication and
  authorization are implemented.
- CRUD, invitation publishing, and a test runner are not configured yet.
