# Watercolor Voyage — Static Theme Assets

Directory convention: `public/themes/<theme-slug>/`

This directory holds **reusable, static theme artwork only** for `watercolor-voyage`.
Customer-uploaded couple photos, gallery images, and background audio must remain in Supabase Storage (`invitation-media`, `invitation-audio`) and must **never** be placed here.

## Current Status (Phase 1 Finalization — Release Pending)

- **Disk inventory:** 22 static assets (19 optimized WebP + 3 vector SVG), totaling **1,091,753 bytes (~1.04 MiB)** within the manifest's `1,200,000`-byte total budget and `250,000`-byte critical asset budget.
- **Provenance:** Owner-confirmed as `Owner-created using Figma AI` (with OpenAI C2PA provenance observed in the original `voyage-flourish` source).
- **Licensing status:** All 22 entries in `src/features/themes/custom/watercolor-voyage/assets-manifest.ts` remain `verificationStatus: "unresolved"` pending explicit review and documentation of applicable Figma AI and OpenAI commercial-use terms.
- **Turntable visual (`MusicScene`):** The inline geometric SVG turntable rendered in `src/features/themes/custom/watercolor-voyage/scenes/music-scene.tsx` has been **explicitly approved by the owner as the Phase 1 release visual**. No replacement watercolor turntable artwork is required for Phase 1 scope. This visual-design approval does not establish commercial-use licensing for any asset in this directory.

## Licensing Rules (Required Before Production Activation)

Before changing any manifest entry from `verificationStatus: "unresolved"` to `"verified"` or activating `watercolor-voyage`:

1. Verify zero-budget compliance (no paid packs, subscriptions, or paywalled assets).
2. Verify that applicable terms explicitly permit **commercial use** AND **inclusion inside a customizable digital wedding invitation end-product/template** (check redistribution and template restrictions).
3. Record exact `source`, `license`, `attributionRequired`, `attributionText` (if any), and update `verificationStatus: "verified"` in `src/features/themes/custom/watercolor-voyage/assets-manifest.ts`.
4. Maintain optimization within the manifest's `budgetBytes` (`criticalMaxBytes` and `totalMaxBytes`).
