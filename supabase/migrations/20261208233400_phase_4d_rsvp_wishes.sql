BEGIN;

CREATE TABLE public.public_submission_rate_limits (
  invitation_id uuid NOT NULL
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  submission_type text NOT NULL
    CHECK (submission_type IN ('rsvp', 'wish')),
  window_started_at timestamptz NOT NULL,
  submission_count integer NOT NULL CHECK (submission_count > 0),
  PRIMARY KEY (invitation_id, submission_type)
);

ALTER TABLE public.public_submission_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.public_submission_rate_limits
  FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.consume_public_submission_slot(
  p_invitation_id uuid,
  p_submission_type text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_submission_count integer;
BEGIN
  IF p_submission_type IS NULL
    OR p_submission_type NOT IN ('rsvp', 'wish')
  THEN
    RETURN false;
  END IF;

  INSERT INTO public.public_submission_rate_limits AS current_window (
    invitation_id,
    submission_type,
    window_started_at,
    submission_count
  )
  VALUES (
    p_invitation_id,
    p_submission_type,
    v_now,
    1
  )
  ON CONFLICT (invitation_id, submission_type)
  DO UPDATE SET
    window_started_at = CASE
      WHEN current_window.window_started_at <= v_now - interval '1 minute'
        THEN EXCLUDED.window_started_at
      ELSE current_window.window_started_at
    END,
    submission_count = CASE
      WHEN current_window.window_started_at <= v_now - interval '1 minute'
        THEN 1
      ELSE current_window.submission_count + 1
    END
  RETURNING current_window.submission_count
  INTO v_submission_count;

  RETURN v_submission_count <= 60;
END;
$function$;

REVOKE ALL ON FUNCTION public.consume_public_submission_slot(uuid, text)
  FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.submit_public_rsvp(
  p_slug text,
  p_guest_token text,
  p_attendance_status text,
  p_guest_count integer
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  v_invitation_id uuid;
  v_guest_id uuid;
BEGIN
  IF p_slug IS NULL
    OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    OR p_attendance_status IS NULL
    OR p_attendance_status NOT IN ('attending', 'not_attending', 'uncertain')
    OR p_guest_count IS NULL
    OR p_guest_count < 0
    OR (
      p_attendance_status = 'attending'
      AND p_guest_count < 1
    )
    OR (
      p_attendance_status = 'not_attending'
      AND p_guest_count <> 0
    )
  THEN
    RETURN 'invalid';
  END IF;

  IF p_guest_token IS NULL
    OR pg_catalog.char_length(p_guest_token) NOT BETWEEN 32 AND 256
  THEN
    RETURN 'invalid_guest';
  END IF;

  SELECT invitation.id
  INTO v_invitation_id
  FROM public.invitations AS invitation
  JOIN public.invitation_settings AS settings
    ON settings.invitation_id = invitation.id
  WHERE invitation.slug = p_slug
    AND invitation.status = 'published'
    AND settings.show_rsvp;

  IF NOT FOUND THEN
    RETURN 'unavailable';
  END IF;

  SELECT guest.id
  INTO v_guest_id
  FROM public.guests AS guest
  WHERE guest.invitation_id = v_invitation_id
    AND guest.guest_token = p_guest_token;

  IF NOT FOUND THEN
    RETURN 'invalid_guest';
  END IF;

  IF NOT public.consume_public_submission_slot(v_invitation_id, 'rsvp') THEN
    RETURN 'rate_limited';
  END IF;

  INSERT INTO public.rsvps (
    guest_id,
    attendance_status,
    guest_count
  )
  VALUES (
    v_guest_id,
    p_attendance_status,
    p_guest_count
  )
  ON CONFLICT (guest_id)
  DO UPDATE SET
    attendance_status = EXCLUDED.attendance_status,
    guest_count = EXCLUDED.guest_count,
    submitted_at = pg_catalog.clock_timestamp();

  RETURN 'success';
END;
$function$;

CREATE FUNCTION public.submit_public_wish(
  p_slug text,
  p_guest_token text,
  p_sender_name text,
  p_message text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  v_invitation_id uuid;
  v_guest_id uuid;
BEGIN
  IF p_slug IS NULL
    OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    OR p_sender_name IS NULL
    OR pg_catalog.char_length(pg_catalog.btrim(p_sender_name)) NOT BETWEEN 1 AND 100
    OR p_message IS NULL
    OR pg_catalog.char_length(pg_catalog.btrim(p_message)) NOT BETWEEN 1 AND 2000
  THEN
    RETURN 'invalid';
  END IF;

  IF p_guest_token IS NOT NULL
    AND pg_catalog.char_length(p_guest_token) NOT BETWEEN 32 AND 256
  THEN
    RETURN 'invalid_guest';
  END IF;

  SELECT invitation.id
  INTO v_invitation_id
  FROM public.invitations AS invitation
  JOIN public.invitation_settings AS settings
    ON settings.invitation_id = invitation.id
  WHERE invitation.slug = p_slug
    AND invitation.status = 'published'
    AND settings.show_wishes;

  IF NOT FOUND THEN
    RETURN 'unavailable';
  END IF;

  IF p_guest_token IS NOT NULL THEN
    SELECT guest.id
    INTO v_guest_id
    FROM public.guests AS guest
    WHERE guest.invitation_id = v_invitation_id
      AND guest.guest_token = p_guest_token;

    IF NOT FOUND THEN
      RETURN 'invalid_guest';
    END IF;
  END IF;

  IF NOT public.consume_public_submission_slot(v_invitation_id, 'wish') THEN
    RETURN 'rate_limited';
  END IF;

  INSERT INTO public.wishes (
    invitation_id,
    guest_id,
    sender_name,
    message,
    moderation_status
  )
  VALUES (
    v_invitation_id,
    v_guest_id,
    pg_catalog.btrim(p_sender_name),
    pg_catalog.btrim(p_message),
    'pending'
  );

  RETURN 'success';
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_public_rsvp(text, text, text, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_rsvp(text, text, text, integer)
  TO anon, authenticated;

REVOKE ALL ON FUNCTION public.submit_public_wish(text, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_wish(text, text, text, text)
  TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_invitation(
  p_slug text,
  p_guest_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  invitation_row record;
  guest_id uuid;
  guest_name text;
BEGIN
  IF p_slug IS NULL
    OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  THEN
    RETURN NULL;
  END IF;

  SELECT
    invitation.id,
    invitation.title,
    invitation.slug,
    invitation.published_at,
    invitation.theme_id
  INTO invitation_row
  FROM public.invitations AS invitation
  WHERE invitation.slug = p_slug
    AND invitation.status = 'published';

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF p_guest_token IS NOT NULL THEN
    IF pg_catalog.char_length(p_guest_token) NOT BETWEEN 32 AND 256 THEN
      RETURN NULL;
    END IF;

    SELECT guest.id, guest.name
    INTO guest_id, guest_name
    FROM public.guests AS guest
    WHERE guest.invitation_id = invitation_row.id
      AND guest.guest_token = p_guest_token;

    IF NOT FOUND THEN
      RETURN NULL;
    END IF;
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'invitation',
    pg_catalog.jsonb_build_object(
      'title', invitation_row.title,
      'slug', invitation_row.slug,
      'published_at', invitation_row.published_at,
      'couple',
      (
        SELECT pg_catalog.jsonb_build_object(
          'groom_name', couple.groom_name,
          'bride_name', couple.bride_name,
          'groom_description', couple.groom_description,
          'bride_description', couple.bride_description,
          'groom_social_url', couple.groom_social_url,
          'bride_social_url', couple.bride_social_url
        )
        FROM public.couples AS couple
        WHERE couple.invitation_id = invitation_row.id
      ),
      'events',
      COALESCE(
        (
          SELECT pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
              'id', event.id,
              'title', event.title,
              'event_type', event.event_type,
              'start_at', event.start_at,
              'end_at', event.end_at,
              'venue_name', event.venue_name,
              'address', event.address,
              'maps_url', event.maps_url
            )
            ORDER BY event.start_at
          )
          FROM public.events AS event
          WHERE event.invitation_id = invitation_row.id
        ),
        '[]'::jsonb
      ),
      'theme',
      (
        SELECT pg_catalog.jsonb_build_object(
          'name', theme.name,
          'slug', theme.slug,
          'description', theme.description,
          'thumbnail_path', theme.thumbnail_path,
          'configuration', theme.configuration
        )
        FROM public.themes AS theme
        WHERE theme.id = invitation_row.theme_id
      ),
      'settings',
      (
        SELECT pg_catalog.jsonb_build_object(
          'show_countdown', settings.show_countdown,
          'show_gallery', settings.show_gallery,
          'show_rsvp', settings.show_rsvp,
          'show_wishes', settings.show_wishes,
          'show_gift', settings.show_gift,
          'background_music_url', settings.background_music_url,
          'configuration',
          CASE
            WHEN settings.show_gift
              AND pg_catalog.jsonb_typeof(
                settings.configuration -> 'gift'
              ) = 'object'
            THEN pg_catalog.jsonb_build_object(
              'gift',
              pg_catalog.jsonb_build_object(
                'bank_name',
                COALESCE(
                  pg_catalog.to_jsonb(
                    settings.configuration #>> '{gift,bank_name}'
                  ),
                  pg_catalog.to_jsonb(''::text)
                ),
                'account_holder',
                COALESCE(
                  pg_catalog.to_jsonb(
                    settings.configuration #>> '{gift,account_holder}'
                  ),
                  pg_catalog.to_jsonb(''::text)
                ),
                'account_number',
                COALESCE(
                  pg_catalog.to_jsonb(
                    settings.configuration #>> '{gift,account_number}'
                  ),
                  pg_catalog.to_jsonb(''::text)
                ),
                'note',
                COALESCE(
                  pg_catalog.to_jsonb(
                    settings.configuration #>> '{gift,note}'
                  ),
                  pg_catalog.to_jsonb(''::text)
                )
              )
            )
            ELSE '{}'::jsonb
          END
        )
        FROM public.invitation_settings AS settings
        WHERE settings.invitation_id = invitation_row.id
      ),
      'media',
      COALESCE(
        (
          SELECT pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
              'file_name', media.file_name,
              'file_path', media.file_path,
              'file_type', media.file_type,
              'file_size', media.file_size::text,
              'created_at', media.created_at
            )
            ORDER BY media.created_at
          )
          FROM public.media AS media
          WHERE media.invitation_id = invitation_row.id
            AND EXISTS (
              SELECT 1
              FROM public.invitation_settings AS settings
              WHERE settings.invitation_id = invitation_row.id
                AND settings.show_gallery
            )
        ),
        '[]'::jsonb
      ),
      'wishes',
      CASE
        WHEN EXISTS (
          SELECT 1
          FROM public.invitation_settings AS settings
          WHERE settings.invitation_id = invitation_row.id
            AND settings.show_wishes
        )
        THEN COALESCE(
          (
            SELECT pg_catalog.jsonb_agg(
              pg_catalog.jsonb_build_object(
                'sender_name', approved_wish.sender_name,
                'message', approved_wish.message,
                'created_at', approved_wish.created_at
              )
              ORDER BY approved_wish.created_at DESC
            )
            FROM (
              SELECT wish.sender_name, wish.message, wish.created_at
              FROM public.wishes AS wish
              WHERE wish.invitation_id = invitation_row.id
                AND wish.moderation_status = 'approved'
              ORDER BY wish.created_at DESC
              LIMIT 100
            ) AS approved_wish
          ),
          '[]'::jsonb
        )
        ELSE '[]'::jsonb
      END
    ),
    'guest',
    CASE
      WHEN p_guest_token IS NULL THEN NULL
      ELSE pg_catalog.jsonb_build_object(
        'name', guest_name,
        'rsvp',
        CASE
          WHEN EXISTS (
            SELECT 1
            FROM public.invitation_settings AS settings
            WHERE settings.invitation_id = invitation_row.id
              AND settings.show_rsvp
          )
          THEN (
            SELECT pg_catalog.jsonb_build_object(
              'attendance_status', rsvp.attendance_status,
              'guest_count', rsvp.guest_count
            )
            FROM public.rsvps AS rsvp
            WHERE rsvp.guest_id = guest_id
          )
          ELSE NULL
        END
      )
    END
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.get_public_invitation(text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_invitation(text, text)
  TO anon, authenticated;

COMMIT;
