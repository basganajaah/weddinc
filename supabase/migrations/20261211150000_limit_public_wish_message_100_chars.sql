-- Enforce 100-character maximum on new public wish submissions in
-- submit_public_wish() while keeping public.wishes table check (1..2000)
-- intact so legacy wishes longer than 100 characters remain valid.

BEGIN;

CREATE OR REPLACE FUNCTION public.submit_public_wish(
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
    OR pg_catalog.char_length(pg_catalog.btrim(p_message)) NOT BETWEEN 1 AND 100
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

REVOKE ALL ON FUNCTION public.submit_public_wish(text, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_public_wish(text, text, text, text)
  TO anon, authenticated;

COMMIT;
