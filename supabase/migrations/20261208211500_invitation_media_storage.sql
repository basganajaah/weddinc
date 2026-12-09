BEGIN;

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'invitation-media',
  'invitation-media',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE FUNCTION public.can_read_published_invitation_media(p_file_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.media AS media
    JOIN public.invitations AS invitation
      ON invitation.id = media.invitation_id
    JOIN public.invitation_settings AS settings
      ON settings.invitation_id = invitation.id
    WHERE media.file_path = p_file_path
      AND invitation.status = 'published'
      AND settings.show_gallery
  );
$function$;

REVOKE ALL ON FUNCTION public.can_read_published_invitation_media(text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_read_published_invitation_media(text)
  TO anon, authenticated;

CREATE POLICY invitation_media_public_gallery_read
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'invitation-media'
    AND public.can_read_published_invitation_media(name)
  );

CREATE POLICY invitation_media_admin_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'invitation-media'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

CREATE POLICY invitation_media_admin_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'invitation-media'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

CREATE POLICY invitation_media_admin_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'invitation-media'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  )
  WITH CHECK (
    bucket_id = 'invitation-media'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

CREATE POLICY invitation_media_admin_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'invitation-media'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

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

    SELECT guest.name
    INTO guest_name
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
      )
    ),
    'guest',
    CASE
      WHEN p_guest_token IS NULL THEN NULL
      ELSE pg_catalog.jsonb_build_object('name', guest_name)
    END
  );
END;
$function$;

COMMIT;
