-- Decisions from design review round 2026-12-15-2 (Mía, 15 Dec 2026), on the concert's Aperçu.
--
-- 1. Set lengths. A Call wanting several acts says how they share the evening: a headliner and
--    openers (each with a length; the headliner usually plays longer) or a co-plateau (everyone
--    plays the same length, the order decided later). Once the lineup is set, the venue may give
--    each act its own length in the times window.
-- 2. The running order stays with the venue until it shares it with the acts (« Partager avec les
--    groupes »), so an act shortlisted first doesn't read itself as the headliner and then see
--    itself moved. Hiding it before then is done by the app: the order and times are in rows the
--    acts on the bill can read anyway (column grants can't differ per user), and nothing in them
--    is private, only not yet final. To review with the dev's security review of this branch.
-- 3. The venue's usual times (arrival, doors, end, set lengths, time between acts, soundcheck per
--    act), kept the first time it saves a concert's times and editable in its profile. Private to
--    the venue: read through my_usual_times(), like load-in notes.

-- 1. Set lengths -------------------------------------------------------------------------------

create type public.set_format as enum ('roles', 'coplateau');

alter table public.availabilities
  add column set_format public.set_format,
  add column headliner_set_length_minutes smallint check (headliner_set_length_minutes between 5 and 600);

comment on column public.availabilities.set_format is
  'With several acts: roles (a headliner and openers) or coplateau (same length, order decided later). Null: not said.';
comment on column public.availabilities.headliner_set_length_minutes is
  'With set_format = roles: the headliner''s set; set_length_minutes is then the openers''.';

-- Visitors read Calls through column grants (20261202120000): add the two new columns.
grant select (set_format, headliner_set_length_minutes) on public.availabilities to anon;

alter table public.booking_artists
  add column set_length_minutes smallint check (set_length_minutes between 5 and 600);

comment on column public.booking_artists.set_length_minutes is
  'This act''s set when it differs from the Call''s. Null: the Call''s length (headliner''s for the last act with roles).';

grant update (set_length_minutes) on public.booking_artists to authenticated;

-- 2. Sharing the running order -----------------------------------------------------------------

alter table public.bookings add column running_order_shared_at timestamptz;

comment on column public.bookings.running_order_shared_at is
  'When the venue shared the running order with the acts. Before then the acts'' Gig page lists the bill without order or times.';

create function public.share_running_order(p_availability uuid) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare
  shared timestamptz;
begin
  if not public.owns_availability(p_availability) then
    raise exception 'not_your_call';
  end if;
  update public.bookings set running_order_shared_at = coalesce(running_order_shared_at, now())
  where availability_id = p_availability
  returning running_order_shared_at into shared;
  if shared is null then
    raise exception 'no_booking';
  end if;
  return shared;
end;
$$;

revoke execute on function public.share_running_order(uuid) from public, anon;
grant execute on function public.share_running_order(uuid) to authenticated;

-- 3. Usual times -------------------------------------------------------------------------------

alter table public.venue_profiles
  add column usual_times jsonb check (usual_times is null or (jsonb_typeof(usual_times) = 'object' and pg_column_size(usual_times) < 2000));

comment on column public.venue_profiles.usual_times is
  'The venue''s usual times: {loadIn, doors, curfew: "HH:MM"; setLength, headliner, changeover, soundcheck: minutes as text}. Private to the venue.';

-- Not in the select grant of venue_profiles (20261212120000), so only this function reads it.
create function public.my_usual_times() returns jsonb
language sql stable security definer set search_path = '' as $$
  select v.usual_times from public.venue_profiles v where v.user_id = auth.uid()
$$;

revoke execute on function public.my_usual_times() from public, anon;
grant execute on function public.my_usual_times() to authenticated;

-- 4. Posters: who adds them -------------------------------------------------------------------
-- Mía, 15 Dec 2026. Bands often make the poster, so by default the acts on the bill can add it too.
-- Two switches, the venue's only:
--   poster_per_act      one poster per act (some venues make one for each act's own social media,
--                       often on co-plateaus) instead of one for the night;
--   posters_venue_only  only the venue adds posters.
-- With one poster for the night, an act may add it when there's none, or replace one another act
-- added, never the venue's. With one per act, an act may add or replace its own, even the venue's.
-- Every file goes to posters/<Call id>/; the functions below record it.

alter table public.availabilities
  add column poster_added_by uuid references public.artist_profiles (id) on delete set null,
  add column poster_per_act boolean not null default false,
  add column posters_venue_only boolean not null default false;

comment on column public.availabilities.poster_added_by is
  'The act on the bill who added the night''s poster; null when the venue did.';
comment on column public.availabilities.poster_per_act is
  'The Date has one poster per act (booking_artists.poster_path) instead of one for the night.';
comment on column public.availabilities.posters_venue_only is
  'Only the venue adds posters; off (the default), the acts on the bill can too.';

alter table public.booking_artists
  add column poster_path text check (char_length(poster_path) <= 300);

comment on column public.booking_artists.poster_path is
  'With availabilities.poster_per_act: this act''s own poster, in posters/<availability id>/.';

-- The venue writes it (its update policy on booking_artists); the column grant opens it.
grant update (poster_path) on public.booking_artists to authenticated;

-- May the signed-in act add a poster to this Date right now?
create function public.can_add_poster(p_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities a
    where a.id::text = p_folder and not a.posters_venue_only and public.is_on_booking(a.id)
      and (a.poster_per_act or a.poster_path is null or a.poster_added_by is not null)
  )
$$;

revoke execute on function public.can_add_poster(text) from public, anon;
grant execute on function public.can_add_poster(text) to authenticated;

create policy "an act on the bill adds a poster" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and public.can_add_poster(public.storage_owner_folder(name)));

-- Records a poster the signed-in act just uploaded: the night's, or its own with one per act.
-- The app deletes the file it replaces first, while the Date still points to it (see
-- can_remove_poster below), so nothing stays in the bucket.
create function public.add_call_poster(p_availability uuid, p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid;
  call public.availabilities;
begin
  select ap.id into me from public.artist_profiles ap
  join public.booking_artists ba on ba.artist_id = ap.id
  join public.bookings b on b.id = ba.booking_id
  where ap.user_id = auth.uid() and b.availability_id = p_availability;
  if me is null then
    raise exception 'not_on_the_bill';
  end if;
  select * into call from public.availabilities where id = p_availability for update;
  if call.posters_venue_only then
    raise exception 'venue_only';
  end if;
  if p_path is null or p_path !~ ('^' || p_availability::text || '/[A-Za-z0-9._-]+$') or p_path like '%..%'
     or not exists (select 1 from storage.objects o where o.bucket_id = 'posters' and o.name = p_path) then
    raise exception 'bad_poster';
  end if;
  if call.poster_per_act then
    update public.booking_artists ba set poster_path = p_path
    from public.bookings b
    where b.id = ba.booking_id and b.availability_id = p_availability and ba.artist_id = me;
  elsif call.poster_path is not null and call.poster_added_by is null then
    raise exception 'venue_poster';
  else
    update public.availabilities set poster_path = p_path, poster_added_by = me where id = p_availability;
  end if;
end;
$$;

revoke execute on function public.add_call_poster(uuid, text) from public, anon;
grant execute on function public.add_call_poster(uuid, text) to authenticated;

-- Removing a poster (Mía, 15 Dec 2026): whoever may add it may remove it, e.g. after a mistake,
-- without having to replace it. The venue already can (its policies, 28 Nov). An act may remove the
-- night's poster when an act added it, or its own with one per act; never with « only the venue ».
-- The file goes first (this policy checks the Date still points to it), then remove_call_poster().
create function public.can_remove_poster(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities a
    where a.id::text = public.storage_owner_folder(p_name) and not a.posters_venue_only and public.is_on_booking(a.id)
      and (
        (not a.poster_per_act and a.poster_path = p_name and a.poster_added_by is not null)
        or (a.poster_per_act and exists (
          select 1 from public.booking_artists ba
          join public.bookings b on b.id = ba.booking_id
          join public.artist_profiles ap on ap.id = ba.artist_id
          where b.availability_id = a.id and ap.user_id = auth.uid() and ba.poster_path = p_name
        ))
      )
  )
$$;

revoke execute on function public.can_remove_poster(text) from public, anon;
grant execute on function public.can_remove_poster(text) to authenticated;

create policy "an act on the bill removes a poster it may change" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters' and public.can_remove_poster(name));

create function public.remove_call_poster(p_availability uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid;
  call public.availabilities;
begin
  select ap.id into me from public.artist_profiles ap
  join public.booking_artists ba on ba.artist_id = ap.id
  join public.bookings b on b.id = ba.booking_id
  where ap.user_id = auth.uid() and b.availability_id = p_availability;
  if me is null then
    raise exception 'not_on_the_bill';
  end if;
  select * into call from public.availabilities where id = p_availability for update;
  if call.posters_venue_only then
    raise exception 'venue_only';
  end if;
  if call.poster_per_act then
    update public.booking_artists ba set poster_path = null
    from public.bookings b
    where b.id = ba.booking_id and b.availability_id = p_availability and ba.artist_id = me;
  elsif call.poster_path is null then
    raise exception 'no_poster';
  elsif call.poster_added_by is null then
    raise exception 'venue_poster';
  else
    update public.availabilities set poster_path = null, poster_added_by = null where id = p_availability;
  end if;
end;
$$;

revoke execute on function public.remove_call_poster(uuid) from public, anon;
grant execute on function public.remove_call_poster(uuid) to authenticated;
