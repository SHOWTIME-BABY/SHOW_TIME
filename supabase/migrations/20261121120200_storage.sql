-- Showtime file storage (Phase 1 prep): photos and technical riders.
--
-- Buckets
-- - venue-photos  public  Venues are public places and visitors can browse them.
-- - artist-photos private Logged-in users only, like artist profiles.
-- - riders        private The artist, and venues the artist applied to.
--
-- Paths: <profile id>/<file name>, e.g. venue-photos/<venue_profiles.id>/stage.jpg.
-- The first folder decides who may write. venue_profiles.photos,
-- artist_profiles.photos and artist_profiles.technical_rider_path store these
-- paths (without the bucket name).
--
-- Size and type limits are enforced by Supabase Storage when uploading.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('venue-photos', 'venue-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('artist-photos', 'artist-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('riders', 'riders', false, 20971520, array['application/pdf'])
on conflict (id) do nothing;

-- A venue may read an artist's rider once that artist has applied to one of
-- its Calls (and hasn't withdrawn), so it can check the stage plot while
-- reviewing and preparing the night.
create function public.venue_can_read_rider(p_artist text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    join public.venue_profiles v on v.id = a.venue_id
    where ap.artist_id::text = p_artist and ap.status <> 'withdrawn' and v.user_id = auth.uid()
  )
$$;

revoke execute on function public.venue_can_read_rider(text) from public, anon;
grant execute on function public.venue_can_read_rider(text) to authenticated;

-- First folder of a path (compared as text, so an odd path never breaks a query). Plain split so the policies don't
-- depend on helpers that differ between Supabase versions.
create function public.storage_owner_folder(p_name text) returns text
language sql immutable set search_path = '' as $$
  select split_part(p_name, '/', 1)
$$;

grant execute on function public.storage_owner_folder(text) to anon, authenticated;

-- Venue photos: anyone can view; the venue manages its own folder.
create policy "venue photos are public" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'venue-photos');
create policy "venue uploads its photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'venue-photos' and public.storage_owner_folder(name) = public.my_venue_id()::text);
create policy "venue replaces its photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'venue-photos' and public.storage_owner_folder(name) = public.my_venue_id()::text)
  with check (bucket_id = 'venue-photos' and public.storage_owner_folder(name) = public.my_venue_id()::text);
create policy "venue deletes its photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'venue-photos' and public.storage_owner_folder(name) = public.my_venue_id()::text);

-- Artist photos: logged-in users can view; the artist manages their own folder.
create policy "artist photos for logged-in users" on storage.objects
  for select to authenticated
  using (bucket_id = 'artist-photos');
create policy "artist uploads their photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'artist-photos' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "artist replaces their photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'artist-photos' and public.storage_owner_folder(name) = public.my_artist_id()::text)
  with check (bucket_id = 'artist-photos' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "artist deletes their photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'artist-photos' and public.storage_owner_folder(name) = public.my_artist_id()::text);

-- Riders: the artist, and venues the artist applied to.
create policy "rider for the artist and venues they applied to" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'riders'
    and (
      public.storage_owner_folder(name) = public.my_artist_id()::text
      or public.venue_can_read_rider(public.storage_owner_folder(name))
    )
  );
create policy "artist uploads their rider" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'riders' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "artist replaces their rider" on storage.objects
  for update to authenticated
  using (bucket_id = 'riders' and public.storage_owner_folder(name) = public.my_artist_id()::text)
  with check (bucket_id = 'riders' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "artist deletes their rider" on storage.objects
  for delete to authenticated
  using (bucket_id = 'riders' and public.storage_owner_folder(name) = public.my_artist_id()::text);
