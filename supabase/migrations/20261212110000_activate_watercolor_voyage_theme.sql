BEGIN;

-- Ensure the Watercolor Voyage custom Scene Engine theme row exists and is
-- active in public.themes (supabase/seed.sql is not executed on Supabase Cloud).
-- Preserves all existing free Landing Engine themes untouched.
INSERT INTO public.themes (
  name,
  slug,
  description,
  configuration,
  is_active
)
VALUES (
  'Watercolor Voyage',
  'watercolor-voyage',
  'An immersive, watercolor stationery invitation arranged as a guided scene experience.',
  '{"version": 1}'::jsonb,
  true
)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  configuration = EXCLUDED.configuration,
  is_active = true;

COMMIT;
