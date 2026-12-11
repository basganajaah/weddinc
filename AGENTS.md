
# AGENTS.md

# Wedding Invitation Management System

## 1. Project Overview

Build a web-based Wedding Invitation Management System (**Weddinc**).

The application allows one administrator (the owner of the service) to create, manage, customize, and publish multiple wedding invitation websites for different couples.

This is currently a single-admin application for the MVP, not a multi-tenant SaaS platform or marketplace.

### Development Workflow & Canonical Instructions

- **Antigravity** is the active coding-agent workflow for this repository.
- **`AGENTS.md` is the single canonical source of project-wide rules** (Antigravity automatically discovers and loads `AGENTS.md` from the repository root).
- The approved planning baseline for the next two phases (Phase 1: Theme Architecture & System Separation; Phase 2: Weddinc Product Design & Experience) lives in `docs/planning/product-theme-architecture/PRODUCT-THEME-ARCHITECTURE-PLAN.md` (frozen planning artifact).

### Business Requirements

- Only one administrator uses the management dashboard in the current MVP.
- The administrator manages multiple wedding invitations.
- Each couple has one public wedding invitation website.
- Couples/customers do not have dashboard accounts in the current MVP.
- Customers place orders through external communication channels such as WhatsApp.
- Payments are handled manually outside the application.
- No payment gateway or in-app payment processing is required.
- Guests access public invitations through unique URLs.
- Guests can receive personalized invitation links.
- The architecture should allow future expansion (such as a public marketing site and, later, optional restricted customer access) without premature complexity.

Do not introduce multi-tenancy, customer authentication, subscription management, or payment processing unless explicitly requested.

## 2. Technology Stack

Current installed stack (verify exact versions in `package.json`):

- Next.js App Router (`16.5.0`, using `src/proxy.ts`)
- React (`19.3.1`)
- TypeScript with strict mode
- Tailwind CSS (`4.3.3`)
- Lucide React for icons
- `@teispace/next-themes` for admin light/dark theme switching
- `react-day-picker` for date selection
- Supabase PostgreSQL for database
- Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`) for administrator authentication
- Supabase Storage for customer-uploaded media and audio
- Zod (`4.x`) for validation
- Vercel for Next.js hosting
- pnpm as package manager
- Git and GitHub for version control

Planned / optional tooling (not currently installed in `package.json`; install only when explicitly needed and approved):

- Vitest for unit and integration testing
- React Testing Library for component testing
- Playwright for end-to-end testing
- React Hook Form (only if form complexity genuinely requires it)

Do not assume an animation library (e.g., Framer Motion, GSAP) is installed; prefer CSS transitions/keyframes and standard Web APIs unless a dependency is explicitly approved.

Use compatible, stable versions of dependencies.

Before installing a dependency, check whether the functionality can be implemented with the existing stack.

Do not add unnecessary libraries.

## 3. Architecture

Use a modular monolith architecture.

The application should remain a single Next.js application. Do not create separate Express servers, microservices, or additional backend applications.

Separate responsibilities into:

### Presentation Layer

- Administrator dashboard
- Public wedding invitation pages
- Reusable UI components
- Forms and interactive components

### Application Layer

- Invitation management
- Couple management
- Event management
- Guest management
- RSVP management
- Wishes management
- Theme management
- Media management

### Infrastructure Layer

- Supabase database
- Supabase authentication
- Supabase storage
- External integrations when necessary

### Implementation Rules

- Use Server Components by default.
- Use Client Components only when interactivity or browser APIs are required.
- Use Server Actions for appropriate internal mutations.
- Use Route Handlers for public HTTP endpoints or integrations that require HTTP APIs.
- Keep business logic separate from UI components.
- Use reusable services and validation schemas.
- Do not place database logic directly inside presentation components.
- Do not overengineer abstractions.

## 4. Project Structure

Use a feature-oriented structure that fits Next.js conventions.

Current structure (with planned Phase 1 theme directories noted):

src/
  app/
    (auth)/
      admin/
        login/
    (admin)/
      admin/
        invitations/
          new/
          [id]/
            edit/
            events/
            guests/
            media/
            preview/
            rsvps/
            wishes/
    (public)/
      invitation/
        [slug]/
          page.tsx
          guest/
            [token]/
              page.tsx
    api/
      admin/
        invitations/
          [id]/
            audio/
            media/
    layout.tsx
    globals.css
    page.tsx
  proxy.ts

  components/
    admin/
    ...

  features/
    auth/
    couples/
    dashboard/
    events/
    guests/
    invitations/
      components/
      services/
      schemas/
      types.ts
    media/
    public-invitations/
    rsvps/
    themes/
      # Phase 1 adds manifests/, engines/ (landing, scene), and custom/<slug>/
    wishes/

  lib/
    supabase/

public/
  # Phase 1 adds themes/<theme-slug>/ for static, licensed theme artwork

supabase/
  migrations/
  seed.sql

docs/
  planning/

Only create new folders when they are needed by the active implementation subphase.

## 5. Database Design

Use PostgreSQL through Supabase.

Use UUID primary keys, foreign keys, timestamps with timezone, appropriate indexes, constraints, and explicit delete behavior.

Initial tables:

### profiles

- id: UUID, references auth.users
- full_name
- created_at
- updated_at

### invitations

- id: UUID primary key
- slug: unique
- title
- status: draft, published, archived
- theme_id
- published_at
- created_at
- updated_at

### couples

- id: UUID primary key
- invitation_id: unique foreign key
- groom_name
- bride_name
- optional descriptions and social media information
- created_at
- updated_at

### events

- id: UUID primary key
- invitation_id: foreign key
- title
- event_type
- start_at
- end_at
- venue_name
- address
- maps_url
- created_at
- updated_at

One invitation can have multiple events.

### guests

- id: UUID primary key
- invitation_id: foreign key
- name
- guest_token: unique, cryptographically random token
- optional category
- optional WhatsApp phone number and manual distribution status (`pending`, `sent`)
- created_at
- updated_at

### rsvps

- id: UUID primary key
- guest_id: unique foreign key
- attendance_status: attending, not_attending, uncertain
- guest_count
- optional message
- submitted_at
- updated_at

### wishes

- id: UUID primary key
- invitation_id: foreign key
- guest_id: nullable foreign key
- sender_name
- message
- moderation_status: pending, approved, rejected
- created_at

### themes

- id: UUID primary key
- name
- slug: unique
- description
- thumbnail_path
- configuration: JSONB
- is_active
- created_at
- updated_at

### media

- id: UUID primary key
- invitation_id: foreign key
- file_name
- file_path
- desktop_file_path (nullable optional desktop image variant)
- file_type
- file_size
- created_at

### invitation_settings

- id: UUID primary key
- invitation_id: unique foreign key
- show_countdown
- show_gallery
- show_rsvp
- show_wishes
- show_gift
- background_music_url
- configuration: JSONB
- updated_at

Additional tables such as orders or activity_logs are optional future enhancements. Do not implement them without a real requirement.

### Database Rules

- Every invitation must have its own unique slug.
- Every invitation's related data must be associated with its invitation_id.
- Enforce data integrity using foreign keys and database constraints.
- Add indexes for frequently queried columns.
- Use migrations as the source of truth for database changes.
- Do not manually modify production schema without a migration.
- Avoid unnecessary duplication of data.
- Keep `public.themes` limited to theme identity, availability (`is_active`), and validated declarative metadata/configuration. Do not add a database migration specifically for theme engines right now; resolve engines and scene definitions from source-controlled manifests keyed by `themes.slug`.
- Never store executable code, React components, JavaScript, or unrestricted animation instructions in the database.

## 6. Authentication and Authorization

Only the administrator needs authentication.

Use Supabase Auth with the recommended Next.js SSR integration.

Requirements:

- No public customer registration.
- No customer dashboard.
- No public access to administrator pages.
- Protect administrator routes and server operations.
- Verify authentication and authorization on the server.
- Never rely only on hiding UI elements or middleware for security.
- Use secure session handling.
- Do not expose Supabase service-role keys to the browser.
- Use environment variables for secrets.
- Provision the administrator securely.

## 7. Row Level Security

Enable Row Level Security on all tables exposed through the Supabase Data API.

Policies must distinguish between administrator access and public access.

### Administrator

- Can manage invitations.
- Can manage couples, events, guests, themes, and media.
- Can review RSVP submissions.
- Can moderate wishes.
- Can access dashboard statistics.

### Public Visitors

- Can only access published invitation data intended for public display.
- Cannot access draft or archived invitations.
- Cannot retrieve the complete guest list.
- Can submit validated RSVP data through a controlled server-side operation.
- Can submit wishes that require moderation.

Guest tokens must be verified server-side. Do not expose private guest data or use sequential database IDs as public guest identifiers.

Review all RLS policies before production deployment.

## 8. Guest Personalization

Each guest may receive a personalized invitation URL.

Use a path segment for the token:

/invitation/{slug}/guest/{guestToken}

For example: `/invitation/andi-salsa/guest/RANDOM_GUEST_TOKEN`.

Requirements:

- Generate tokens using cryptographically secure randomness.
- Tokens must be sufficiently long and unpredictable.
- Verify tokens on the server.
- Do not use guest names as authorization tokens.
- Do not expose guest lists through public APIs.
- A guest should only be able to submit or update their own RSVP.
- Enforce one RSVP per guest at the database level.

## 9. Application Features

### Administrator Dashboard

Overview statistics:

- Total invitations
- Published invitations
- Draft invitations
- Total guests
- Total attending guests
- Total non-attending guests
- Recent activity when available

Statistics must come from real database data, not hardcoded dummy values.

### Invitation Management

- Create invitations.
- Edit invitations.
- Preview invitations.
- Publish invitations.
- Archive invitations.
- Manage invitation slugs.
- Configure invitation settings.

### Couple Management

- Groom information.
- Bride information.
- Couple descriptions.
- Optional social media information.

### Event Management

- Create multiple events per invitation.
- Manage ceremony and reception details.
- Manage event date and time.
- Manage venue and address.
- Provide map links.

### Guest Management

- Add guests manually.
- Edit and delete guests.
- Import guests using CSV.
- Generate personalized invitation links.
- Copy and share guest links.
- Validate imported records.
- Detect duplicates.
- Report invalid CSV rows.

### RSVP Management

- Display RSVP statistics.
- Display guest attendance status.
- Allow guests to submit RSVP.
- Prevent duplicate RSVP records.
- Validate guest count.
- Allow the administrator to review submissions.

### Wishes Management

- Allow visitors to submit wishes.
- Store new wishes as pending.
- Allow administrator approval or rejection.
- Only display approved wishes publicly.
- Validate message length and content.

### Theme Management & Two-Engine Architecture

Approved architectural decisions for Weddinc's theme system:

- **Two experience engines:**
  - **`landing` engine**: conventional scroll-based invitation experience used by the existing free themes (`modern-minimal`, `classic-elegance`, `botanical-romance`) and future free themes. Existing free themes must remain visually and behaviorally unchanged.
  - **`scene` engine**: immersive, viewport-oriented scene-based experience used by custom themes (starting with `watercolor-voyage`), supporting variable scene sequences, a typed motion/transition registry, explicit navigation controls, and `prefers-reduced-motion` accessibility.
- **One invitation uses exactly one experience engine.** Never mix `landing` and `scene` engines within a single invitation.
- **Source-controlled theme manifests:** theme engine type (`landing` or `scene`), tier (`free` or `custom`), scene definitions, and transition references live in source-controlled manifests registered by `themes.slug`.
- **Database boundary:** the `themes` table stores theme identity and availability metadata (`id`, `slug`, `name`, `description`, `thumbnail_path`, `configuration`, `is_active`). No engine-specific database migration is required at this stage, and no executable code may be stored in the database.
- **Theme ownership:** the developer/owner authors, maintains, and releases themes in source code; the administrator selects themes and manages invitation content. Do not build a drag-and-drop theme builder or allow arbitrary theme code execution.
- **Asset separation:** reusable, commercially licensed theme artwork lives under `public/themes/<theme-slug>/`; customer-uploaded couple photos, gallery images, and background audio remain in Supabase Storage (`invitation-media`, `invitation-audio`).
- **Admin Preview parity:** Admin Preview must render invitations through the same engine dispatcher used for public invitations (in a contained preview mode) so both `landing` and `scene` themes can be previewed accurately.

### Media Management

- Upload couple photos.
- Upload gallery images.
- Manage invitation-specific media.
- Validate file types and sizes.
- Store media in Supabase Storage.
- Use secure storage policies.
- Optimize images when appropriate.

## 10. Public Invitation Website

Public invitation pages use dynamic routes based on invitation slug.

Example:

/invitation/andi-salsa

Requirements:

- Only published invitations are publicly accessible.
- Display couple information.
- Display event details.
- Display countdown when enabled.
- Display gallery when enabled.
- Display RSVP when enabled.
- Display approved wishes when enabled.
- Display optional gift information when enabled.
- Support personalized guest names.
- Provide responsive layouts.
- Provide appropriate metadata and social sharing previews.
- Include loading, error, and not-found states.

Build reusable invitation sections so themes can share functionality without forcing every theme to look identical.

The public invitation design should feel elegant, romantic, polished, and premium.

## 11. UI/UX Guidelines

### Admin Dashboard

Use a clean, minimalist, professional interface.

Design principles:

- Neutral background.
- Subtle borders.
- Consistent spacing.
- Clear typography hierarchy.
- Restrained colors.
- Consistent component styles.
- Accessible contrast.
- Clear loading, empty, error, and success states.
- Responsive layouts for desktop, tablet, and smartphone.

Avoid excessive gradients, unnecessary animations, and generic AI-generated dashboard aesthetics.

### Admin UI consistency standards

- Keep admin UI polished, minimal, elegant, professional, and English-only.
- Reuse design tokens and shared components; use Lucide React for UI icons.
- Keep forms centered, balanced, responsive, and consistent in field sizing and spacing.
- Preserve entered form values when client-side or server-side validation fails; reset or redirect only after success.
- Style dropdowns, selects, menus, buttons, switches, checkboxes, inputs, textareas, and date/time pickers consistently.
- Support light and dark themes and appropriate keyboard, focus, hover, disabled, and error states.
- Inspect existing components before adding new ones, and avoid native-looking controls when an established custom pattern exists.

### Public Invitation

The public invitation has a different visual identity from the admin dashboard.

Design principles:

- Elegant and romantic.
- Typography appropriate for wedding invitations.
- Strong visual hierarchy.
- High-quality image presentation.
- Smooth, unobtrusive animations.
- Mobile-first design.
- Configurable theme colors and typography.

Avoid sacrificing usability for decoration.

## 12. Routing and Workflow

### Administrator Workflow

1. Administrator logs in.
2. Opens dashboard.
3. Creates a new invitation after receiving an order.
4. Enters couple information.
5. Adds event information.
6. Selects a theme.
7. Configures invitation sections.
8. Uploads photos.
9. Adds or imports guest data.
10. Previews the invitation.
11. Publishes the invitation.
12. Shares public and personalized links.
13. Monitors RSVP and wishes.
14. Moderates wishes.

Payment confirmation happens outside this application.

### Public Workflow

1. Guest opens an invitation URL.
2. Server verifies invitation publication status.
3. Public invitation content is displayed.
4. Personalized guest information is resolved using the token when present.
5. Guest submits RSVP or wishes.
6. Server validates the submission.
7. Database stores the result.
8. Administrator can review the result in the dashboard.

## 13. Validation and Security

Use Zod for server-side validation.

Requirements:

- Validate every external input.
- Never trust client-side validation alone.
- Prevent SQL injection through safe parameterized database operations.
- Validate external URLs.
- Restrict upload MIME types and file sizes.
- Use safe file naming.
- Prevent unauthorized access to private files.
- Apply rate limiting to login, RSVP, wishes, and token verification.
- Use a shared rate-limiting mechanism suitable for serverless deployment. Do not rely on in-memory maps.
- Protect against spam and automated submissions.
- Avoid exposing secrets in logs or error responses.
- Apply appropriate security headers, including CSP where practical, X-Content-Type-Options, Referrer-Policy, and HSTS in production.
- Use HTTPS in production.

Do not implement security controls that break legitimate application functionality. Review CSP and storage policies carefully.

## 14. Caching and Performance

- Prefer Server Components for server-rendered data.
- Avoid unnecessary client-side fetching.
- Optimize images.
- Avoid unnecessary dependencies and large client bundles.
- Use pagination for large guest lists.
- Use appropriate database indexes.
- Cache only data that is safe to cache.
- Ensure invitation updates and publication changes do not leave stale public pages.
- Use appropriate Next.js revalidation mechanisms when needed.
- Review caching behavior before enabling any advanced caching features.

Do not assume that all pages should be statically generated or cached.

## 15. Testing Strategy

Target testing stack (not yet installed in `package.json`; add only when explicitly approved):

- Vitest for unit tests.
- React Testing Library for component tests.
- Playwright for end-to-end tests.

Test important cases:

### Unit Tests

- Zod schemas.
- Guest token generation and verification.
- Business logic.
- RSVP validation.
- CSV validation.

### Integration Tests

- Invitation CRUD.
- Guest management.
- CSV import.
- RSVP submission.
- Wishes submission and moderation.
- Authentication and authorization.
- RLS behavior.

### End-to-End Tests

- Administrator login.
- Create invitation.
- Edit invitation.
- Publish invitation.
- Open public invitation.
- Open personalized guest link.
- Submit RSVP.
- Submit wishes.
- Moderate wishes.

Test unauthorized access and invalid input explicitly.

## 16. Infrastructure and Deployment

Current services:

- Supabase for PostgreSQL, Auth, and Storage.
- GitHub for source control.
- Vercel for Next.js hosting.

Operate within a zero-cost budget on free tiers when practical. Do not introduce paid services, APIs, asset platforms, or animation services without explicit owner approval.

Before public launch or any hosting change:

- Verify current Next.js compatibility.
- Verify App Router, Server Components, Server Actions, and Route Handler support.
- Verify runtime and package compatibility.
- Review free-tier limits and commercial-use restrictions (including Vercel Hobby and Supabase Free terms).
- Document environment variables and deployment steps.

Do not assume free tiers are unlimited.

Do not recommend a hosting plan whose terms prohibit the intended commercial use.

## 17. Development Phases

The initial core single-admin application (database, RLS, auth, admin dashboard, public invitations, guests, RSVP, wishes, gallery media, audio, and admin preview) is already operational.

The next evolution follows the approved two-phase plan in `docs/planning/product-theme-architecture/PRODUCT-THEME-ARCHITECTURE-PLAN.md`:

- **Phase 1 — Theme Architecture & System Separation**: documentation baseline, theme manifests and engine resolution, `landing` vs `scene` renderer separation (including Admin Preview), motion/transition registry and scene navigation, static theme assets, and Watercolor Voyage implementation.
- **Phase 2 — Weddinc Product Design & Experience**: public marketing website, theme showcase with isolated static-fixture demos, contact-first MVP workflow (WhatsApp), and design-only preparation for future customer registration, approval, ownership, and RLS.

Implement one subphase at a time. Do not skip subphases or implement future customer-access features without explicit approval.

## 18. Coding Standards

- Use TypeScript strict mode.
- Avoid `any` unless there is a documented reason.
- Use meaningful variable and function names.
- Prefer small, focused components.
- Keep business logic separate from UI.
- Avoid unnecessary abstractions.
- Avoid duplicated code.
- Follow existing project conventions.
- Use accessible semantic HTML.
- Handle loading, error, and empty states.
- Do not leave unused imports or dead code.
- Do not introduce deprecated APIs.
- Do not ignore TypeScript or ESLint errors.
- Keep dependencies minimal.
- Do not silently change architectural decisions.

## 19. Documentation

Documentation ownership model:

- `AGENTS.md`: canonical project-wide rules and architectural constraints (loaded automatically by Antigravity).
- `.github/copilot-instructions.md`: legacy compatibility pointer to `AGENTS.md` (do not duplicate rules).
- `DATABASE.md`: actual database schema, migrations, RLS, storage buckets, and local Supabase workflow.
- `docs/planning/`: frozen planning baselines (do not silently rewrite during implementation).
- `README.md`: repository overview and quickstart.
- Optional dedicated docs (`ARCHITECTURE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `ENVIRONMENT.md`, `DEVELOPMENT.md`) may be added as needed.

Documentation must reflect the actual implementation, not an imagined future architecture.

## 20. Agent Responsibilities

Before implementing any significant feature:

1. Read this file.
2. Inspect the existing project structure.
3. Inspect relevant source files and package versions.
4. Understand the requested change.
5. Identify potential impacts on architecture, database, security, and existing functionality.
6. Provide an implementation plan when the task is substantial.
7. Implement only the requested scope.
8. Run relevant linting, type checks, and tests.
9. Summarize changed files and remaining issues.

Do not generate the entire application in one operation.

Do not install dependencies, modify architecture, or delete existing files without a clear reason.

When requirements are ambiguous or conflict with this document, explain the conflict and ask for clarification before making major architectural decisions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
