-- Showcase demo invitations for public theme previews (fictional couple & content).
-- After applying: run scripts/clone-showcase-demo-storage.sh locally (or follow
-- supabase/sql/showcase-demo-STORAGE.md on Supabase Cloud) to copy media/audio assets.

BEGIN;

-- Remove prior showcase rows so this migration stays idempotent.
DELETE FROM public.invitations
WHERE slug IN (
  'demo-modern-minimal',
  'demo-classic-elegance',
  'demo-botanical-romance'
);

-- Fixed invitation IDs simplify storage cloning (prefix matches file_path).
INSERT INTO public.invitations (id, slug, title, status, theme_id, published_at)
VALUES
  (
    'c0de0001-0001-4001-8001-000000000001',
    'demo-modern-minimal',
    'Wedding Celebration',
    'draft',
    (SELECT id FROM public.themes WHERE slug = 'modern-minimal'),
    NULL
  ),
  (
    'c0de0002-0002-4002-8002-000000000002',
    'demo-classic-elegance',
    'Wedding Celebration',
    'draft',
    (SELECT id FROM public.themes WHERE slug = 'classic-elegance'),
    NULL
  ),
  (
    'c0de0003-0003-4003-8003-000000000003',
    'demo-botanical-romance',
    'Wedding Celebration',
    'draft',
    (SELECT id FROM public.themes WHERE slug = 'botanical-romance'),
    NULL
  );

INSERT INTO public.couples (
  invitation_id,
  groom_name,
  bride_name,
  groom_father_name,
  groom_mother_name,
  bride_father_name,
  bride_mother_name,
  groom_description,
  bride_description,
  groom_photo_path,
  bride_photo_path
)
SELECT
  inv.id,
  'Arin Wijaya',
  'Sora Hartono',
  'Budi Wijaya',
  'Diana Wijaya',
  'Hartono Santoso',
  'Laras Hartono',
  'Calm, curious, and always up for a long walk after rain.',
  'Loves handwritten notes, farmer''s markets, and Sunday breakfasts.',
  inv.id::text || '/couple/groom-eb1c65e3-b214-4bb8-a222-2dc32b260f6d.jpg',
  inv.id::text || '/couple/bride-606d1f54-e5c9-4a53-aadb-de0c796e0ba8.jpg'
FROM public.invitations inv
WHERE inv.slug LIKE 'demo-%';

INSERT INTO public.events (
  invitation_id,
  title,
  event_type,
  start_at,
  end_at,
  venue_name,
  address,
  maps_url
)
SELECT
  inv.id,
  ev.title,
  ev.event_type,
  ev.start_at,
  ev.end_at,
  ev.venue_name,
  ev.address,
  ev.maps_url
FROM public.invitations inv
CROSS JOIN (
  VALUES
    (
      'Sacred Vows',
      'ceremony',
      timestamptz '2027-08-15 03:00:00+00',
      timestamptz '2027-08-15 05:00:00+00',
      'Glasshouse Garden',
      'Jl. Kemang Raya No. 12, Jakarta Selatan',
      'https://maps.google.com/?q=Glasshouse+Garden+Jakarta'
    ),
    (
      'Evening Reception',
      'reception',
      timestamptz '2027-08-15 09:00:00+00',
      timestamptz '2027-08-15 14:00:00+00',
      'Glasshouse Garden',
      'Jl. Kemang Raya No. 12, Jakarta Selatan',
      'https://maps.google.com/?q=Glasshouse+Garden+Jakarta'
    )
) AS ev(title, event_type, start_at, end_at, venue_name, address, maps_url)
WHERE inv.slug LIKE 'demo-%';

INSERT INTO public.invitation_settings (
  invitation_id,
  language,
  show_countdown,
  show_gallery,
  show_rsvp,
  show_wishes,
  show_gift,
  background_music_url,
  music_title,
  music_artist,
  music_lyric_excerpt,
  configuration
)
SELECT
  inv.id,
  'en',
  true,
  true,
  true,
  true,
  true,
  inv.id::text || '/2825da86-9456-4b91-9725-eab45e529050.mp3',
  'Golden Hour',
  'Weddinc Ensemble',
  'Under quiet skies we found our place',
  jsonb_build_object(
    'gift',
    jsonb_build_object(
      'note',
      'Your presence is the greatest gift. For those who wish to send a wedding gift, we appreciate your kindness.',
      'bank_name',
      'BCA',
      'card_preset',
      'blue',
      'account_holder',
      'Arin Wijaya',
      'account_number',
      '8800112233'
    )
  )
FROM public.invitations inv
WHERE inv.slug LIKE 'demo-%';

INSERT INTO public.media (
  invitation_id,
  file_name,
  file_path,
  desktop_file_path,
  file_type,
  file_size
)
SELECT
  inv.id,
  m.file_name,
  inv.id::text || '/' || m.suffix,
  CASE
    WHEN m.desktop_suffix IS NOT NULL THEN inv.id::text || '/' || m.desktop_suffix
    ELSE NULL
  END,
  m.file_type,
  m.file_size
FROM public.invitations inv
CROSS JOIN (
  VALUES
    (
      'garden-portrait.jpg',
      '2564eb3c-b407-4e0c-8b8b-f32e2d3f9716.jpg',
      '5fa353d9-e4c8-4adc-b98c-4e8c30e85176-desktop.jpg',
      'image/jpeg',
      178589
    ),
    (
      'table-details.jpg',
      '69e87cde-d9a3-4cda-819a-87b1b30bd3fb.jpg',
      'af8d976f-0936-415d-a389-54131ec1ed8b-desktop.jpg',
      'image/jpeg',
      363039
    )
) AS m(file_name, suffix, desktop_suffix, file_type, file_size)
WHERE inv.slug LIKE 'demo-%';

INSERT INTO public.guests (invitation_id, name, guest_token, category)
SELECT
  inv.id,
  'Showcase Guest',
  CASE inv.slug
    WHEN 'demo-modern-minimal' THEN 'showcase_demo_guest_mm_0123456789ab'
    WHEN 'demo-classic-elegance' THEN 'showcase_demo_guest_ce_0123456789ab'
    WHEN 'demo-botanical-romance' THEN 'showcase_demo_guest_br_0123456789ab'
  END,
  'showcase'
FROM public.invitations inv
WHERE inv.slug LIKE 'demo-%';

INSERT INTO public.wishes (
  invitation_id,
  guest_id,
  sender_name,
  message,
  moderation_status
)
SELECT
  inv.id,
  NULL,
  w.sender_name,
  w.message,
  'approved'
FROM public.invitations inv
CROSS JOIN (
  VALUES
    (
      'Maya Permata',
      'Wishing you both a lifetime of warmth and quiet adventure together.'
    ),
    (
      'Riko Santana',
      'So happy to celebrate this beautiful chapter with you both.'
    ),
    (
      'Nina Adella',
      'May your days be filled with grace, laughter, and shared sunsets.'
    )
) AS w(sender_name, message)
WHERE inv.slug LIKE 'demo-%';

UPDATE public.invitations
SET
  status = 'published',
  published_at = timestamptz '2026-12-28 08:00:00+00'
WHERE slug IN (
  'demo-modern-minimal',
  'demo-classic-elegance',
  'demo-botanical-romance'
);

COMMIT;