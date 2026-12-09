BEGIN;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) > 0),
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  thumbnail_path text,
  configuration jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(configuration) = 'object'),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (char_length(btrim(title)) > 0),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  theme_id uuid REFERENCES public.themes (id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT invitations_published_at_required
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE TABLE public.couples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL UNIQUE
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  groom_name text NOT NULL CHECK (groom_name ~ '[^[:space:]]'),
  bride_name text NOT NULL CHECK (bride_name ~ '[^[:space:]]'),
  groom_description text,
  bride_description text,
  groom_social_url text,
  bride_social_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) > 0),
  event_type text NOT NULL
    CHECK (event_type IN ('ceremony', 'reception', 'other')),
  start_at timestamptz NOT NULL,
  end_at timestamptz,
  venue_name text NOT NULL CHECK (char_length(btrim(venue_name)) > 0),
  address text NOT NULL CHECK (char_length(btrim(address)) > 0),
  maps_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT events_end_after_start
    CHECK (end_at IS NULL OR end_at > start_at)
);

CREATE TABLE public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) > 0),
  guest_token text NOT NULL UNIQUE
    CHECK (char_length(btrim(guest_token)) BETWEEN 32 AND 256),
  category text CHECK (category IS NULL OR char_length(btrim(category)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT guests_id_invitation_id_unique UNIQUE (id, invitation_id)
);

CREATE TABLE public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_id uuid NOT NULL UNIQUE
    REFERENCES public.guests (id) ON DELETE CASCADE,
  attendance_status text NOT NULL
    CHECK (attendance_status IN ('attending', 'not_attending', 'uncertain')),
  guest_count integer NOT NULL DEFAULT 1
    CHECK (guest_count >= 0),
  message text CHECK (message IS NULL OR char_length(btrim(message)) > 0),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rsvps_guest_count_matches_status CHECK (
    (attendance_status <> 'attending' OR guest_count >= 1)
    AND (attendance_status <> 'not_attending' OR guest_count = 0)
  )
);

CREATE TABLE public.wishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  guest_id uuid,
  sender_name text NOT NULL CHECK (char_length(btrim(sender_name)) > 0),
  message text NOT NULL
    CHECK (char_length(btrim(message)) BETWEEN 1 AND 2000),
  moderation_status text NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT wishes_guest_same_invitation
    FOREIGN KEY (guest_id, invitation_id)
    REFERENCES public.guests (id, invitation_id)
    ON DELETE SET NULL (guest_id)
);

CREATE TABLE public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  file_name text NOT NULL CHECK (char_length(btrim(file_name)) > 0),
  file_path text NOT NULL CHECK (char_length(btrim(file_path)) > 0),
  file_type text NOT NULL CHECK (char_length(btrim(file_type)) > 0),
  file_size bigint NOT NULL CHECK (file_size > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT media_invitation_file_path_unique UNIQUE (invitation_id, file_path)
);

CREATE TABLE public.invitation_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL UNIQUE
    REFERENCES public.invitations (id) ON DELETE CASCADE,
  show_countdown boolean NOT NULL DEFAULT false,
  show_gallery boolean NOT NULL DEFAULT false,
  show_rsvp boolean NOT NULL DEFAULT false,
  show_wishes boolean NOT NULL DEFAULT false,
  show_gift boolean NOT NULL DEFAULT false,
  background_music_url text,
  configuration jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(configuration) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX invitations_status_created_at_idx
  ON public.invitations (status, created_at DESC);
CREATE INDEX invitations_theme_id_idx
  ON public.invitations (theme_id)
  WHERE theme_id IS NOT NULL;
CREATE INDEX themes_active_name_idx
  ON public.themes (name)
  WHERE is_active;
CREATE INDEX events_invitation_start_at_idx
  ON public.events (invitation_id, start_at);
CREATE INDEX guests_invitation_name_idx
  ON public.guests (invitation_id, name);
CREATE INDEX rsvps_attendance_status_idx
  ON public.rsvps (attendance_status);
CREATE INDEX wishes_guest_invitation_id_idx
  ON public.wishes (guest_id, invitation_id)
  WHERE guest_id IS NOT NULL;
CREATE INDEX wishes_invitation_status_created_at_idx
  ON public.wishes (invitation_id, moderation_status, created_at DESC);
CREATE INDEX media_invitation_created_at_idx
  ON public.media (invitation_id, created_at DESC);

CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION public.enforce_published_invitation_couple()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
BEGIN
  IF NEW.status = 'published'
    AND NOT EXISTS (
      SELECT 1
      FROM public.couples AS couple
      WHERE couple.invitation_id = NEW.id
        AND couple.groom_name ~ '[^[:space:]]'
        AND couple.bride_name ~ '[^[:space:]]'
    )
  THEN
    RAISE EXCEPTION
      'An invitation cannot be published without a complete couple record'
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE FUNCTION public.prevent_removing_published_couple()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
DECLARE
  invitation_ids uuid[];
  invitation_id_to_lock uuid;
  invitation_status text;
  old_invitation_status text;
BEGIN
  IF TG_OP = 'UPDATE'
    AND NEW.invitation_id IS NOT DISTINCT FROM OLD.invitation_id
  THEN
    RETURN NEW;
  END IF;

  -- An FK cascade is nested; do not update a parent that is being deleted.
  IF TG_OP = 'DELETE' AND pg_catalog.pg_trigger_depth() > 1 THEN
    RETURN OLD;
  END IF;

  IF TG_OP = 'DELETE' THEN
    invitation_ids := ARRAY[OLD.invitation_id];
  ELSE
    invitation_ids := ARRAY[OLD.invitation_id, NEW.invitation_id];
  END IF;

  FOR invitation_id_to_lock IN
    SELECT DISTINCT candidate_invitation_id
    FROM pg_catalog.unnest(invitation_ids) AS candidate(candidate_invitation_id)
    ORDER BY candidate_invitation_id
  LOOP
    IF invitation_id_to_lock = OLD.invitation_id THEN
      UPDATE public.invitations AS invitation
      SET updated_at = pg_catalog.now()
      WHERE invitation.id = invitation_id_to_lock
      RETURNING invitation.status INTO invitation_status;

      IF FOUND THEN
        old_invitation_status := invitation_status;
      END IF;
    ELSE
      SELECT invitation.status
      INTO invitation_status
      FROM public.invitations AS invitation
      WHERE invitation.id = invitation_id_to_lock
      FOR UPDATE;
    END IF;
  END LOOP;

  IF old_invitation_status = 'published' THEN
    RAISE EXCEPTION
      'A couple cannot be removed or reassigned while its invitation is published'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER themes_set_updated_at
  BEFORE UPDATE ON public.themes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER invitations_set_updated_at
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER couples_set_updated_at
  BEFORE UPDATE ON public.couples
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER events_set_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER guests_set_updated_at
  BEFORE UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER rsvps_set_updated_at
  BEFORE UPDATE ON public.rsvps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER invitation_settings_set_updated_at
  BEFORE UPDATE ON public.invitation_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER invitations_require_complete_couple
  BEFORE INSERT OR UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.enforce_published_invitation_couple();
CREATE TRIGGER couples_protect_published_invitation
  BEFORE UPDATE OR DELETE ON public.couples
  FOR EACH ROW EXECUTE FUNCTION public.prevent_removing_published_couple();

CREATE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS admin_profile
    WHERE admin_profile.id = (SELECT auth.uid())
  );
$function$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_published_invitation_couple() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_removing_published_couple() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitation_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_admin_gate
  ON public.profiles AS RESTRICTIVE FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.is_admin()));
CREATE POLICY profiles_update_admin_gate
  ON public.profiles AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.is_admin()))
  WITH CHECK (id = (SELECT auth.uid()) AND (SELECT public.is_admin()));

CREATE POLICY themes_select_admin_gate
  ON public.themes AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY themes_insert_admin_gate
  ON public.themes AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY themes_update_admin_gate
  ON public.themes AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY invitations_select_admin_gate
  ON public.invitations AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY invitations_insert_admin_gate
  ON public.invitations AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY invitations_update_admin_gate
  ON public.invitations AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY couples_select_admin_gate
  ON public.couples AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY couples_insert_admin_gate
  ON public.couples AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY couples_update_admin_gate
  ON public.couples AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY couples_delete_admin_gate
  ON public.couples AS RESTRICTIVE FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY events_select_admin_gate
  ON public.events AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY events_insert_admin_gate
  ON public.events AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY events_update_admin_gate
  ON public.events AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY events_delete_admin_gate
  ON public.events AS RESTRICTIVE FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY guests_select_admin_gate
  ON public.guests AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY guests_insert_admin_gate
  ON public.guests AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY guests_update_admin_gate
  ON public.guests AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY guests_delete_admin_gate
  ON public.guests AS RESTRICTIVE FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY rsvps_select_admin_gate
  ON public.rsvps AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY wishes_select_admin_gate
  ON public.wishes AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY wishes_update_admin_gate
  ON public.wishes AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY media_select_admin_gate
  ON public.media AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY media_insert_admin_gate
  ON public.media AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY media_update_admin_gate
  ON public.media AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY media_delete_admin_gate
  ON public.media AS RESTRICTIVE FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY invitation_settings_select_admin_gate
  ON public.invitation_settings AS RESTRICTIVE FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY invitation_settings_insert_admin_gate
  ON public.invitation_settings AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY invitation_settings_update_admin_gate
  ON public.invitation_settings AS RESTRICTIVE FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

REVOKE ALL PRIVILEGES ON TABLE
  public.profiles,
  public.themes,
  public.invitations,
  public.couples,
  public.events,
  public.guests,
  public.rsvps,
  public.wishes,
  public.media,
  public.invitation_settings
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name) ON TABLE public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE
  public.themes,
  public.invitations,
  public.couples,
  public.invitation_settings
TO authenticated;
GRANT DELETE ON TABLE public.couples TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.events,
  public.guests,
  public.media
TO authenticated;

GRANT SELECT ON TABLE public.rsvps TO authenticated;
GRANT SELECT ON TABLE public.wishes TO authenticated;
GRANT UPDATE (moderation_status) ON TABLE public.wishes TO authenticated;

CREATE POLICY profiles_select_admin
  ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.is_admin()));
CREATE POLICY profiles_update_admin
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) AND (SELECT public.is_admin()))
  WITH CHECK (id = (SELECT auth.uid()) AND (SELECT public.is_admin()));

CREATE POLICY themes_select_admin
  ON public.themes FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY themes_insert_admin
  ON public.themes FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY themes_update_admin
  ON public.themes FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY invitations_select_admin
  ON public.invitations FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY invitations_insert_admin
  ON public.invitations FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY invitations_update_admin
  ON public.invitations FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY couples_select_admin
  ON public.couples FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY couples_insert_admin
  ON public.couples FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY couples_update_admin
  ON public.couples FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY couples_delete_admin
  ON public.couples FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY events_select_admin
  ON public.events FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY events_insert_admin
  ON public.events FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY events_update_admin
  ON public.events FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY events_delete_admin
  ON public.events FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY guests_select_admin
  ON public.guests FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY guests_insert_admin
  ON public.guests FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY guests_update_admin
  ON public.guests FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY guests_delete_admin
  ON public.guests FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY rsvps_select_admin
  ON public.rsvps FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY wishes_select_admin
  ON public.wishes FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY wishes_update_admin
  ON public.wishes FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY media_select_admin
  ON public.media FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY media_insert_admin
  ON public.media FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY media_update_admin
  ON public.media FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY media_delete_admin
  ON public.media FOR DELETE TO authenticated
  USING ((SELECT public.is_admin()));

CREATE POLICY invitation_settings_select_admin
  ON public.invitation_settings FOR SELECT TO authenticated
  USING ((SELECT public.is_admin()));
CREATE POLICY invitation_settings_insert_admin
  ON public.invitation_settings FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY invitation_settings_update_admin
  ON public.invitation_settings FOR UPDATE TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

COMMIT;
