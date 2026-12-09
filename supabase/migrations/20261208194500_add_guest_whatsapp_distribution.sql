BEGIN;

ALTER TABLE public.guests
  ADD COLUMN phone_number text,
  ADD COLUMN distribution_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN distribution_status_updated_at timestamptz;

ALTER TABLE public.guests
  ADD CONSTRAINT guests_phone_number_indonesian_mobile
    CHECK (
      phone_number IS NULL
      OR phone_number ~ '^628[1-9][0-9]{6,10}$'
    ),
  ADD CONSTRAINT guests_distribution_status_valid
    CHECK (distribution_status IN ('pending', 'sent'));

COMMIT;
