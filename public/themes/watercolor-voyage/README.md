# Watercolor Voyage — Static Theme Assets

Directory convention: `public/themes/<theme-slug>/`

This directory holds **reusable, static theme artwork only** for `watercolor-voyage`.
Customer-uploaded couple photos, gallery images, and background audio must remain in Supabase Storage (`invitation-media`, `invitation-audio`) and must **never** be placed here.

## Current Status (Phase 1.E)

All files currently in this folder are **internal placeholders only** (`verificationStatus: "placeholder"` in `src/features/themes/custom/watercolor-voyage/assets-manifest.ts`). No final artwork or third-party assets have been added.

## Replacement & Licensing Rules (Before Phase 1.F Release)

Before replacing any placeholder with final artwork:
1. Verify zero-budget compliance (no paid packs, subscriptions, or paywalled assets).
2. Verify the license explicitly permits **commercial use** AND **inclusion inside a customizable digital wedding invitation end-product/template** (check redistribution and template restrictions).
3. Record exact `source`, `license`, `attributionRequired`, `attributionText` (if any), and set `verificationStatus: "verified"` in `src/features/themes/custom/watercolor-voyage/assets-manifest.ts`.
4. Optimize assets offline (prefer SVG for linework/ornaments and WebP/AVIF for painted textures) and stay within the manifest's `budgetBytes` (`criticalMaxBytes` and `totalMaxBytes`).
