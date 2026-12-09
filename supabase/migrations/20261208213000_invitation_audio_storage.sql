
BEGIN;

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'invitation-audio',
  'invitation-audio',
  false,
  5242880,
  ARRAY['audio/mpeg', 'audio/wav', 'audio/ogg']
)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE FUNCTION public.can_read_published_invitation_audio(
  p_file_path text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.invitation_settings AS settings
    JOIN public.invitations AS invitation
      ON invitation.id = settings.invitation_id
    WHERE settings.background_music_url = p_file_path
      AND invitation.status = 'published'
  );
$function$;

REVOKE ALL ON FUNCTION
  public.can_read_published_invitation_audio(text)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
  public.can_read_published_invitation_audio(text)
  TO anon, authenticated;

CREATE POLICY invitation_audio_public_read
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'invitation-audio'
    AND public.can_read_published_invitation_audio(name)
  );

CREATE POLICY invitation_audio_admin_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'invitation-audio'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

CREATE POLICY invitation_audio_admin_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'invitation-audio'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

CREATE POLICY invitation_audio_admin_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'invitation-audio'
    AND (SELECT public.is_admin())
    AND EXISTS (
      SELECT 1
      FROM public.invitations AS invitation
      WHERE invitation.id::text = (storage.foldername(name))[1]
    )
  );

COMMIT;
