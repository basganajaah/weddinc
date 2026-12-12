# Database foundation

The schema source of truth is the ordered migration history in
[`supabase/migrations`](./supabase/migrations/). The initial migration defines
the application tables, constraints, indexes, update triggers, grants, and
row-level security policies. Later migrations add schema changes without
rewriting that history.

## Tables and relationships

| Table                           | Purpose and relationships                                                                                                                                                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`                      | Admin allowlist; `id` references `auth.users.id`. Provision only the one owner account.                                                                                                                                                       |
| `themes`                        | Reusable theme definitions (identity, availability, and landing-page styling metadata). A theme can be referenced by multiple invitations.                                                                                                    |
| `invitations`                   | One record per invitation, with a unique public slug and optional theme.                                                                                                                                                                      |
| `couples`                       | Optional while an invitation is a draft; unique `invitation_id` allows at most one couple per invitation. Includes optional nullable parent-name fields (`groom_father_name`, `groom_mother_name`, `bride_father_name`, `bride_mother_name`) and optional nullable profile photo paths (`groom_photo_path`, `bride_photo_path`). |
| `events`                        | One invitation has zero or more events.                                                                                                                                                                                                       |
| `guests`                        | One invitation has zero or more guests; tokens are globally unique. Optional WhatsApp numbers are stored in normalized Indonesian international format, with a manual pending/sent distribution status.                                       |
| `rsvps`                         | At most one RSVP per guest; deleting a guest deletes its RSVP.                                                                                                                                                                                |
| `wishes`                        | Invitation-scoped wishes; an optional guest reference must belong to the same invitation.                                                                                                                                                     |
| `media`                         | Invitation-scoped media metadata; file paths are unique within an invitation. Includes an optional nullable `desktop_file_path` for desktop image variants.                                                                                   |
| `invitation_settings`           | At most one settings record per invitation. Includes `language` (`en` or `id`, default `en`), `background_music_url`, and associated nullable music metadata (`music_title`, `music_artist`, `music_lyric_excerpt`).                                                                    |
| `public_submission_rate_limits` | Internal private rate-limit table for public RSVP and wish submissions; no Data API privileges are granted.                                                                                                                                   |

Invitation-owned couples, events, guests, wishes, media, and settings are
cascaded when the invitation is deleted. Deleting a theme sets an invitation's
`theme_id` to `NULL`. Deleting an Auth user cascades to its profile. Deleting a
guest cascades to its RSVP and clears only `wishes.guest_id`, retaining the
invitation's wish. All foreign keys have explicit delete behavior.

Draft invitations may be created and edited without a couple. The
`couples.invitation_id` unique constraint enforces at most one couple per
invitation. Before an invitation is inserted or updated with `status =
'published'`, a database trigger requires exactly one couple row with
non-whitespace `groom_name` and `bride_name`. The column constraints enforce
those names for every couple row. A second trigger prevents deleting or
reassigning a couple while its invitation remains published; transition the
invitation out of `published` first. Removing or reassigning a couple writes
the old invitation's `updated_at`, creating a row-version conflict with a
concurrent publication even under `REPEATABLE READ`. Reassignment locks the
old and new invitation rows in UUID order; only the old invitation is written.
The existing timestamp trigger sets the write's timestamp. Under
`REPEATABLE READ` or `SERIALIZABLE`, a concurrent operation may receive a
serialization failure and must retry the entire transaction.

An authenticated admin may delete a couple from a draft or archived invitation.
The same trigger rejects deletion from a published invitation. During an
`ON DELETE CASCADE` initiated by deleting an invitation, the nested couple
trigger does not touch the parent row, since that invitation is itself being
removed.

Concurrent couple deletion or reassignment and privileged deletion of an
affected parent invitation can still deadlock because the child-row trigger
and FK cascade acquire locks in opposite order. PostgreSQL detects the
deadlock and aborts one transaction; privileged maintenance tooling must
retry the entire transaction. The authenticated application role cannot
delete invitations.

The earlier deferred constraint triggers requiring a couple at every
transaction commit have been removed. Invitation creation and couple creation
can now occur in separate transactions while the invitation remains a draft.

## Integrity and defaults

- IDs are UUIDs; timestamps use `timestamptz`.
- `created_at` and `updated_at` default to the current time. A shared
  `set_updated_at()` trigger maintains `updated_at` on updates.
- Invitation slugs must be lowercase alphanumeric segments separated by
  hyphens. Status is limited to `draft`, `published`, or `archived`; a
  published invitation must have `published_at` and a complete couple row.
- `theme_id` is nullable so a draft can exist before a theme is selected.
- Event types are `ceremony`, `reception`, or `other`. If `end_at` is set, it
  must be later than `start_at`.
- A guest token must be unique and 32–256 characters. This constraint does
  not establish token entropy; application code must generate tokens using
  cryptographically secure randomness.
- Guest WhatsApp phone numbers are nullable and, when present, use the
  normalized `62...` Indonesian mobile format. Distribution status defaults to
  `pending` and is limited to `pending` or `sent`; the last manual update time
  is nullable for guests whose status has not been manually changed.
- RSVP counts cannot be negative. An `attending` RSVP requires at least one
  attendee, and a `not_attending` RSVP requires zero. `uncertain` permits any
  nonnegative count. No maximum is imposed until a business limit is chosen.
- Wish messages stored in `public.wishes` retain a table check of 1–2,000 non-whitespace characters for backward compatibility with legacy records, while `submit_public_wish` enforces a 1–100 non-whitespace character limit on all new public wish submissions (`20261211150000_limit_public_wish_message_100_chars.sql`).
- Theme and invitation-settings `configuration` values must be JSON objects.
- **Theme architecture boundary:** `public.themes` stores theme identity, availability (`is_active`), and declarative landing-page metadata (`configuration`). Experience engines (`landing` and `scene`), theme tiers, and scene/transition manifests live in application source code and are registered by `themes.slug`. No engine-specific database migration is required at this stage, and executable code must never be stored in the database.
- Invitation gift details are stored under
  `invitation_settings.configuration.gift` with `bank_name`,
  `account_holder`, `account_number`, `note`, and `card_preset` (`blue`, `black`, `green`, `yellow`, `gray`; default `blue`). The public invitation RPC
  includes this object only when `show_gift` is enabled (`20261211140000_gift_card_preset_in_public_rpc.sql`).
- Invitation language (`invitation_settings.language`, default `'en'`, constrained to `'en'` or `'id'`) is exposed through `get_public_invitation` (`20261212100000_invitation_language.sql`).
- Couple parent names (`groom_father_name`, `groom_mother_name`,
  `bride_father_name`, `bride_mother_name`) and couple profile photo paths (`groom_photo_path`, `bride_photo_path`, stored in `invitation-media` under `<invitation_id>/couple/<role>-<uuid>.<ext>`) are nullable, optional, and
  non-whitespace when set; they are not required for publishing (`20261211100000`, `20261211130000`).
- Music metadata columns on `invitation_settings` (`music_title`,
  `music_artist` up to 120 chars; `music_lyric_excerpt` up to 100 chars) are
  nullable and constrained by
  `invitation_settings_music_metadata_requires_audio` so metadata cannot exist
  when `background_music_url` is `NULL`. Existing rows with uploaded audio and
  `NULL` metadata remain valid; requiring `music_title` and `music_artist` on
  new/updated audio saves is enforced in Zod and `saveInvitationSettings`, and
  `get_public_invitation` returns music metadata only when audio, title, and
  artist are all present.
- Invitation-owned foreign keys and lookup fields have supporting indexes;
  primary keys and unique constraints provide their own indexes.
- Social and external URL fields are stored as text. Validate URL schemes and
  input formats in server-side application validation before use.

## Grants and row-level security

RLS is explicitly enabled on all ten application tables. The migration first
revokes table privileges from `PUBLIC`, `anon`, and `authenticated`, then grants
only the following table operations to `authenticated`:

| Table(s)                        | Granted operations                                              |
| ------------------------------- | --------------------------------------------------------------- |
| `profiles`                      | `SELECT`; update `full_name` only                               |
| `themes`, `invitation_settings` | `SELECT`, `INSERT`, `UPDATE`                                    |
| `invitations`                   | `SELECT`, `INSERT`; update `title`, `slug`, and `theme_id` only |
| `couples`                       | `SELECT`, `INSERT`, `UPDATE`, `DELETE`                          |
| `events`, `guests`, `media`     | `SELECT`, `INSERT`, `UPDATE`, `DELETE`                          |
| `rsvps`                         | `SELECT`                                                        |
| `wishes`                        | `SELECT`; update `moderation_status` only                       |

Invitations are archived rather than deleted through the admin role. Themes are
deactivated using `is_active`; drafts may omit a couple or theme, while
publication requires a complete couple and an active selected theme. Events are
optional. Settings are updated in place. Couple deletion is admin-only and the
database trigger permits it only when the old invitation is not published.

The `set_invitation_publication_status(uuid, text)` security-definer function
is the only authenticated path for changing publication status. It verifies
admin access and publication readiness, only permits `draft` to `published` and
`published` to `draft`, and maintains `published_at`. Its execute privilege is
granted only to `authenticated`; direct updates to invitation status and
`published_at` are not granted.

No application-table privileges or RLS policies are granted to `anon`. Each
currently granted table operation has an `AS RESTRICTIVE` policy for
`authenticated` that checks `public.is_admin()`, paired with an
operation-specific permissive policy. This prevents a future permissive policy
from granting an authenticated user access without an admin profile. The
profile policies additionally limit access to the current user's own profile.
An authenticated user without a profile therefore has no application-table
access.

`public.is_admin()` is a `SECURITY DEFINER` SQL function because it must read
`profiles` while that table's RLS policy is being evaluated. It uses an empty
`search_path` and `row_security = off`, and its execute privilege is revoked
from `PUBLIC` and `anon` and granted only to `authenticated`. The function
returns only whether the current Auth user has a profile; it does not create or
modify profiles. Keep its ownership with the trusted migration/table owner so
the helper can safely read `profiles` without recursively applying its RLS.

The couple guard is also `SECURITY DEFINER` so it can reliably inspect and
update invitation rows while RLS is enabled. It uses an empty `search_path`
and `row_security = off`; direct execution is revoked from `PUBLIC`, `anon`,
and `authenticated`. Keep its owner as the trusted migration/table owner.
Authenticated users cannot call it directly; table triggers invoke it for
authorized row operations.

The public invitation RPC (`public.get_public_invitation(text, text)`) is a
separate `SECURITY DEFINER` function that returns only allow-listed data for
published invitations and, when a valid invitation-scoped guest token is
supplied, the guest's name and only that guest's own RSVP when `show_rsvp` is
enabled (`null` when `show_rsvp` is disabled). It returns approved wishes only
when the wishes section is enabled, capped to the 100 most recent entries, and
media records (including optional `desktop_file_path`) only when `show_gallery`
is enabled. It does not grant anonymous table access or return guest tokens,
phone numbers, guest lists, other guests' RSVPs, or unpublished wishes. Keep
its ownership with the trusted migration owner and review its explicit execute
grants before deployment.

Public RSVP and wish submissions use narrowly scoped `SECURITY DEFINER` RPCs
(`submit_public_rsvp` and `submit_public_wish`). They verify that the
invitation is published and the relevant section is enabled; RSVP additionally
requires the guest's invitation-scoped token. Responses are written as one RSVP
per guest, and new wishes always enter moderation as `pending`. The private
`public.public_submission_rate_limits` table, inaccessible through the Data API,
caps each submission type at 60 accepted attempts per invitation per minute via
`consume_public_submission_slot(uuid, text)`. Do not grant anonymous table
access to implement public submissions.

Invitation images use the private `invitation-media` Storage bucket. Admin
object access is limited to paths under an existing invitation UUID; anonymous
reads are allowed only for media records belonging to published invitations
with `show_gallery` enabled (`can_read_published_invitation_media`). Public pages
use one-hour signed URLs and do not receive raw Storage paths. The bucket
accepts JPEG, PNG, and WebP files up to 10 MiB.

Invitation background music uses the private `invitation-audio` Storage bucket
(added in `20261208213000_invitation_audio_storage.sql`). Admin object access
is limited to paths under an existing invitation UUID; anonymous reads are
allowed only for audio files referenced by `invitation_settings.background_music_url`
on published invitations (`can_read_published_invitation_audio`). Public pages
use one-hour signed URLs. The bucket accepts `audio/mpeg`, `audio/wav`, and
`audio/ogg` files up to 5 MiB.

There are no sequences, so no sequence privileges are granted. A
`service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) is not used for ordinary
administrator table requests; it is used strictly server-side in
`src/lib/supabase/admin.ts` (`createAdminClient()`) to generate one-hour signed
Storage URLs for public invitation media and audio in
`src/features/public-invitations/services/public-invitations.ts`. It must never
be exposed to a browser.

## Initial admin provisioning and revocation

The migration intentionally has no profile-insert policy or authenticated
`INSERT`/`DELETE` privilege. Do not add a trigger that creates profiles from
Auth sign-ups.

1. In the Supabase Dashboard, disable public sign-ups and securely create or
   invite the one administrator in **Authentication → Users**.
2. After applying the migration through the approved database workflow, copy
   that Auth user's UUID from the Dashboard.
3. In the Supabase SQL Editor, run the following after replacing both
   placeholders:

   ```sql
   INSERT INTO public.profiles (id, full_name)
   VALUES ('<AUTH_USER_UUID>'::uuid, '<ADMIN_FULL_NAME>');
   ```

Only a trusted Dashboard/database operator should perform this provisioning.
The profile row is the admin allowlist; do not create profiles from a
client-side flow or public registration.

To revoke database admin access, delete that user's profile in the Supabase SQL
Editor:

```sql
DELETE FROM public.profiles
WHERE id = '<AUTH_USER_UUID>'::uuid;
```

Also disable or delete the Auth user in **Authentication → Users** to prevent
future sign-ins. With no profile, the user will fail `public.is_admin()` even
if an existing Auth session remains valid.

## Local Supabase development

The local Supabase stack uses the official CLI (pinned in `devDependencies`)
and Docker Desktop. Start Docker Desktop before running:

```powershell
pnpm exec supabase start
pnpm exec supabase status
```

`supabase start` starts the local services and applies pending migrations.
The checked-in migration was applied and validated against this local stack.
Stop the services without resetting local database data with:

```powershell
pnpm exec supabase stop
```

Apply later pending migrations to the local database with:

```powershell
pnpm exec supabase migration up
```

These commands target the local stack by default. Do not pass `--remote`
unintentionally. (Local CLI metadata under `supabase/.temp/linked-project.json`
may exist when a developer has linked a Cloud project; always verify target
environment status before running remote operations.) To rebuild the local
database from all migrations, `pnpm exec supabase db reset` is available; it is
destructive to local database data and should only be used when that data can be
discarded.

The guest WhatsApp distribution migration
(`20261208194500_add_guest_whatsapp_distribution.sql`) is additive: it adds
nullable phone and status-update timestamp columns, plus a `pending`-defaulted
status column and validation constraints. It does not alter existing rows
other than applying the `pending` default, and it does not change grants or
RLS policies. Apply it locally with `pnpm exec supabase migration up`; do not
reset the database.

The public invitation access migration
(`20261208203500_public_invitation_access_rpc.sql`) adds narrowly scoped RPCs
for retrieving published invitation data and validating a personalized guest
token; it does not grant anonymous access to application tables. The publication
status migration
(`20261208205200_restrict_invitation_publication_status.sql`) restricts
authenticated invitation updates to content columns and adds the controlled
publication-status RPC. Both are additive; apply pending migrations locally
with `pnpm exec supabase migration up` without resetting the database.

The invitation media migration
(`20261208211500_invitation_media_storage.sql`) creates the private image
bucket and narrowly scoped Storage policies, adds a safe public-media access
check, and limits the public invitation RPC to the gift configuration needed
for enabled gift sections. It does not alter existing media rows or the media
table. Apply it locally with `pnpm exec supabase migration up`; no database
reset or manual bucket creation is required.

The invitation audio migration
(`20261208213000_invitation_audio_storage.sql`) creates the private
`invitation-audio` Storage bucket (5 MiB limit; `audio/mpeg`, `audio/wav`,
`audio/ogg`), adds `can_read_published_invitation_audio(text)`, and configures
admin and public-read Storage policies. It is additive and does not alter
existing tables or media rows.

The RSVP and wishes migration
(`20261208233400_phase_4d_rsvp_wishes.sql`) adds the private shared rate-limit
table (`public_submission_rate_limits`) and controlled public submission RPCs,
and updates the public invitation RPC to return only approved wishes and the
current personalized guest's RSVP. It does not grant anonymous table access or
change existing table grants and RLS policies. The follow-up migration
(`20261208233500_fix_public_guest_rsvp_payload.sql`) keeps the same public
payload and corrects its guest-specific RSVP lookup.

The desktop media variant migration
(`20261209142500_media_desktop_variant.sql`) adds the nullable
`desktop_file_path` column (with a non-whitespace check constraint) to
`public.media` and updates `get_public_invitation` to include
`desktop_file_path` in the media payload. The follow-up guard migration
(`20261210191000_guard_public_guest_rsvp_by_show_rsvp.sql`) restores the
`settings.show_rsvp` check on `guest.rsvp` inside `get_public_invitation` while
preserving `desktop_file_path` and explicit `anon`/`authenticated` execute
grants. The shared data foundation migration
(`20261211100000_shared_couple_parents_and_music_metadata.sql`) adds the four
optional nullable parent-name columns to `public.couples`, adds `music_title`,
`music_artist`, and `music_lyric_excerpt` with
`invitation_settings_music_metadata_requires_audio` to
`public.invitation_settings`, and updates `get_public_invitation` to return
optional parent names and complete music metadata. The couple profile photos
migration (`20261211130000_couple_profile_photos.sql`) adds optional nullable
`groom_photo_path` and `bride_photo_path` columns to `public.couples` and
updates `get_public_invitation` to return them independently of gallery media.
The gift card preset migration (`20261211140000_gift_card_preset_in_public_rpc.sql`)
updates `get_public_invitation` to return validated `configuration.gift.card_preset`
(`blue`, `black`, `green`, `yellow`, or `gray`, defaulting to `blue`) when
`show_gift` is enabled. Apply pending migrations
locally with `pnpm exec supabase migration up`; all migrations are additive
and do not reset or rewrite existing guest, RSVP, wish, or media records.

### Local endpoints and DBeaver

| Service                      | Local connection                                    |
| ---------------------------- | --------------------------------------------------- |
| Supabase API                 | `http://127.0.0.1:54321`                            |
| PostgreSQL                   | Host `127.0.0.1`, port `54322`, database `postgres` |
| PostgreSQL local credentials | User `postgres`, password `postgres`                |
| Supabase Studio              | `http://127.0.0.1:54323`                            |
| Mailpit                      | `http://127.0.0.1:54324`                            |

For DBeaver, create a PostgreSQL connection using the PostgreSQL host, port,
database, and local credentials above. The JDBC URL is
`jdbc:postgresql://127.0.0.1:54322/postgres`; SSL can be disabled for this
loopback-only local connection. These default credentials are for the local
Docker database only and must not be used for a hosted project.

The local stack currently runs PostgreSQL 17.12. Optional Analytics is disabled
because its Windows Docker setup would require enabling Docker Desktop's
unauthenticated TCP API. Local Auth self-signup is disabled to match the
single-admin model; create test Auth users only through a trusted local
administrative process, and provision a profile separately when a test needs
admin database access.

`supabase/seed.sql` inserts the three initial theme records using stable slugs.
The theme configurations use `version`, `palette`, `typography`, and `layout`
JSON keys as an application convention; PostgreSQL currently validates only
that `configuration` is a JSON object. No invitation, couple, event, or guest
records are seeded. The insert uses `ON CONFLICT (slug) DO NOTHING`, so
re-running it preserves theme names, descriptions, configurations, and active
states that an administrator has customized.

To apply or rerun the seed without resetting local database data, open
`supabase/seed.sql` in DBeaver connected to the local database and execute it.
The CLI is also configured to run this seed after `supabase db reset`, but that
command is destructive to local Auth users and application data and should not
be used when that data must be retained. Do not run local seed SQL against a
hosted Supabase project.

### Application environment

`.env.example` contains the expected environment variable placeholders. For local
development, set them in the ignored `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<local publishable key>
SUPABASE_SERVICE_ROLE_KEY=<local service role key>
```

Get the local keys from `pnpm exec supabase status`. Use only local keys for
local development; never put `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_`
variable, commit credentials, or reuse a Cloud key locally. The application
consumes `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
in `src/lib/supabase/config.ts`, and `SUPABASE_SERVICE_ROLE_KEY` server-side in
`src/lib/supabase/admin.ts`.

### Migration and database testing

Use the migration as the schema source of truth. Check local migration history
with `pnpm exec supabase migration list`; after adding a migration, apply it
locally with `pnpm exec supabase migration up`. `pnpm exec supabase test db`
runs pgTAP tests when test files have been added under `supabase/tests/`; this
repository does not currently contain a persistent pgTAP suite.

The existing migration was applied locally and runtime-checked using isolated
test records that were rolled back or cleaned up. The checks confirmed:

- Draft invitations can exist without couples; incomplete publishing and
  whitespace-only couple names are rejected. The publication status migration
  additionally requires an active theme before publishing.
- Admins can create, delete, and reassign draft couples. Published couples
  cannot be deleted, reassigned, or changed to whitespace-only names.
- Anonymous access is denied. Authenticated users without a profile cannot
  read or modify application data. An authenticated user with a valid profile
  can perform permitted admin operations.
- In a two-session `REPEATABLE READ` race, couple deletion committed while a
  publisher with a stale snapshot received PostgreSQL's serialization
  failure. The resulting invitation remained a draft without a couple.

Remote Supabase Cloud migration status is not verified from local repository
files alone. Local runtime tests do not replace a final review of
hosted-project configuration, credentials, or policies before production
deployment.
