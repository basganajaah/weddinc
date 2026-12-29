-- Ensure Supabase service_role retains explicit table privileges on all
-- application tables in environments where REVOKE ... FROM PUBLIC does not
-- inherit default grants for service_role (e.g. Supabase Cloud).

GRANT USAGE ON SCHEMA public TO service_role;

GRANT ALL PRIVILEGES ON TABLE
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
TO service_role;
