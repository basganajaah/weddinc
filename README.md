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

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm lint` | Run ESLint |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve a production build |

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
