-- A poster for the night (review 28 Nov 2026): the venue adds one to a Call, and everyone on that
-- night uses the same one, so the confirmed acts see and download it from their Gig page.
--
-- availabilities.poster_path: the file in the `posters` bucket, stored under the Call's id
-- (`<availability id>/<file name>`). The bucket is private: the venue writes, the venue and the
-- acts on the bill read.

alter table public.availabilities
  add column poster_path text check (char_length(poster_path) <= 300);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('posters', 'posters', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- p_folder is the first segment of the file's path: the Call's id, as text.
create function public.can_write_poster(p_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities a
    join public.venue_profiles v on v.id = a.venue_id
    where a.id::text = p_folder and v.user_id = auth.uid()
  )
$$;

create function public.can_read_poster(p_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.can_write_poster(p_folder) or exists (
    select 1 from public.availabilities a
    join public.bookings b on b.availability_id = a.id
    join public.booking_artists ba on ba.booking_id = b.id
    join public.artist_profiles ap on ap.id = ba.artist_id
    where a.id::text = p_folder and ap.user_id = auth.uid()
  )
$$;

revoke execute on function public.can_write_poster(text) from public, anon;
revoke execute on function public.can_read_poster(text) from public, anon;
grant execute on function public.can_write_poster(text) to authenticated;
grant execute on function public.can_read_poster(text) to authenticated;

create policy "poster for the venue and the acts on the bill" on storage.objects
  for select to authenticated
  using (bucket_id = 'posters' and public.can_read_poster(public.storage_owner_folder(name)));
create policy "venue uploads the poster" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and public.can_write_poster(public.storage_owner_folder(name)));
create policy "venue replaces the poster" on storage.objects
  for update to authenticated
  using (bucket_id = 'posters' and public.can_write_poster(public.storage_owner_folder(name)))
  with check (bucket_id = 'posters' and public.can_write_poster(public.storage_owner_folder(name)));
create policy "venue removes the poster" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters' and public.can_write_poster(public.storage_owner_folder(name)));
