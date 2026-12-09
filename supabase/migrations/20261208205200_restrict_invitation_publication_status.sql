BEGIN;

CREATE FUNCTION public.set_invitation_publication_status(
  p_invitation_id uuid,
  p_target_status text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  invitation_row record;
  updated_slug text;
BEGIN
  IF NOT (SELECT public.is_admin()) THEN
    RAISE EXCEPTION 'Administrator access is required.'
      USING ERRCODE = '42501';
  END IF;

  IF p_target_status IS NULL
    OR p_target_status NOT IN ('published', 'draft')
  THEN
    RAISE EXCEPTION 'Invalid invitation status.'
      USING ERRCODE = '22023';
  END IF;

  SELECT
    invitation.slug,
    invitation.title,
    invitation.status,
    invitation.theme_id
  INTO invitation_row
  FROM public.invitations AS invitation
  WHERE invitation.id = p_invitation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF invitation_row.status = 'archived' THEN
    RETURN NULL;
  END IF;

  IF p_target_status = 'published' THEN
    IF invitation_row.status <> 'draft'
      OR pg_catalog.char_length(
        pg_catalog.btrim(invitation_row.title)
      ) = 0
      OR invitation_row.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      OR invitation_row.theme_id IS NULL
      OR NOT EXISTS (
        SELECT 1
        FROM public.themes AS theme
        WHERE theme.id = invitation_row.theme_id
          AND theme.is_active
      )
      OR NOT EXISTS (
        SELECT 1
        FROM public.couples AS couple
        WHERE couple.invitation_id = p_invitation_id
          AND couple.groom_name ~ '[^[:space:]]'
          AND couple.bride_name ~ '[^[:space:]]'
      )
    THEN
      RAISE EXCEPTION 'Invitation is not ready to publish.'
        USING ERRCODE = '23514';
    END IF;

    UPDATE public.invitations AS invitation
    SET status = 'published',
        published_at = pg_catalog.now()
    WHERE invitation.id = p_invitation_id
      AND invitation.status = 'draft'
    RETURNING invitation.slug INTO updated_slug;
  ELSE
    UPDATE public.invitations AS invitation
    SET status = 'draft',
        published_at = NULL
    WHERE invitation.id = p_invitation_id
      AND invitation.status = 'published'
    RETURNING invitation.slug INTO updated_slug;
  END IF;

  RETURN updated_slug;
END;
$function$;

REVOKE ALL ON FUNCTION public.set_invitation_publication_status(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_invitation_publication_status(uuid, text)
  TO authenticated;

REVOKE UPDATE ON TABLE public.invitations FROM authenticated;
GRANT UPDATE (title, slug, theme_id)
  ON TABLE public.invitations TO authenticated;

COMMIT;
