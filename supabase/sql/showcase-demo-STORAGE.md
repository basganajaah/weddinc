# Showcase demo storage (production / Vercel)

Database rows for the three `demo-*` invitations are applied by migration
`20261228130100_seed_showcase_demo_invitations.sql`.

Gallery images, couple portraits, and background audio are **not** in git. Copy
them once from an existing invitation that already has storage uploads (admin
upload or local template).

## Local (Docker)

1. Apply migrations (`pnpm dlx supabase@3.8.0 db reset` or `migration up`).
2. Ensure template invitation `937b873e-8761-4310-b6e4-16c0bb761e5b` still has
   files under `invitation-media` and `invitation-audio` in local storage.
3. Run:

```sh
sh scripts/clone-showcase-demo-storage.sh
```

## Supabase Cloud (weddinc.vercel.app)

1. Run the same showcase migration on the linked project (deploy migrations or
   paste `supabase/migrations/20261228130100_seed_showcase_demo_invitations.sql`
   into the SQL editor).
2. In **Storage**, for each bucket (`invitation-media`, `invitation-audio`),
   duplicate the folder named with your template invitation UUID to:
   - `c0de0001-0001-4001-8001-000000000001`
   - `c0de0002-0002-4002-8002-000000000002`
   - `c0de0003-0003-4003-8003-000000000003`
3. In **Table Editor → storage.objects**, copy rows whose `name` starts with the
   template UUID and duplicate them with the three showcase UUID prefixes (or
   re-upload via admin for one demo invitation and repeat for the other slugs).

Public URLs:

- `/invitation/demo-modern-minimal`
- `/invitation/demo-classic-elegance`
- `/invitation/demo-botanical-romance`

Watercolor Voyage remains on its existing published slug (e.g. `jhidan-restiani`).