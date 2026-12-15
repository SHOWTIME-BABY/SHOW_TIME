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
