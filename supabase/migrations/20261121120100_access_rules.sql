-- Showtime access rules (Phase 0): Row-Level Security, the booking-loop
-- functions and grants. Business rules come from docs/data-model.md and the
-- 2026-11-21 entries in docs/context.md.
--
-- How access works
-- - The browser talks to Supabase as `authenticated` (logged in) or `anon`
--   (logged out). `anon` can only browse open Calls and venues.
-- - Reads and simple owner edits go through RLS policies.
-- - Anything that changes an application's status (apply, shortlist, confirm,
--   decline, withdraw) or creates a booking goes through the functions below,
--   which check who is calling. The app never UPDATEs applications directly.
-- - Helper functions are SECURITY DEFINER so policies can look across tables
--   without RLS recursion. They only return facts about the caller.

-- ---------------------------------------------------------------------------
-- Who is calling
-- ---------------------------------------------------------------------------

create function public.my_role() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.my_venue_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.venue_profiles where user_id = auth.uid()
$$;

create function public.my_artist_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.artist_profiles where user_id = auth.uid()
$$;

create function public.owns_availability(p_availability uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities a
    join public.venue_profiles v on v.id = a.venue_id
    where a.id = p_availability and v.user_id = auth.uid()
  )
$$;

-- The caller is a confirmed act on this Call's booking.
create function public.is_on_booking(p_availability uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.bookings b
    join public.booking_artists ba on ba.booking_id = b.id
    join public.artist_profiles ap on ap.id = ba.artist_id
    where b.availability_id = p_availability and ap.user_id = auth.uid()
  )
$$;

-- The caller has an application (any status) on this Call.
create function public.has_applied(p_availability uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.artist_profiles ar on ar.id = ap.artist_id
    where ap.availability_id = p_availability and ar.user_id = auth.uid()
  )
$$;

create function public.is_listed(p_availability uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities
    where id = p_availability and status in ('open', 'partially_filled')
  )
$$;

create function public.is_application_artist(p_application uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.artist_profiles ar on ar.id = ap.artist_id
    where ap.id = p_application and ar.user_id = auth.uid()
  )
$$;

create function public.is_application_venue(p_application uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    join public.venue_profiles v on v.id = a.venue_id
    where ap.id = p_application and v.user_id = auth.uid()
  )
$$;

-- Messaging rule (data-model.md → Message): the venue can write at any stage
-- except after the artist withdrew; the artist can write once shortlisted or
-- confirmed, or reply to a thread the venue started while still pending.
create function public.can_send_message(p_application uuid, p_sender public.message_sender) returns boolean
language sql stable security definer set search_path = '' as $$
  select case p_sender
    when 'venue' then exists (
      select 1 from public.applications ap
      join public.availabilities a on a.id = ap.availability_id
      join public.venue_profiles v on v.id = a.venue_id
      where ap.id = p_application and v.user_id = auth.uid() and ap.status <> 'withdrawn'
    )
    when 'artist' then exists (
      select 1 from public.applications ap
      join public.artist_profiles ar on ar.id = ap.artist_id
      where ap.id = p_application and ar.user_id = auth.uid()
        and (
          ap.status in ('retained', 'accepted')
          or (ap.status = 'pending' and exists (
            select 1 from public.messages m where m.application_id = ap.id and m.sender = 'venue'
          ))
        )
    )
  end
$$;

-- ---------------------------------------------------------------------------
-- Call status is kept in sync by the database
-- ---------------------------------------------------------------------------

-- open = 0 confirmed, partially_filled = some, filled = desired count reached.
-- `cancelled` is the only status the app sets, and it can't be undone.
create function public.sync_availability_status() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  confirmed integer;
begin
  if tg_op = 'UPDATE' and old.status = 'cancelled' then
    new.status := 'cancelled';
    return new;
  end if;

  if new.status = 'cancelled' then
    new.cancelled_at := coalesce(new.cancelled_at, now());
    return new;
  end if;

  select count(*) into confirmed
  from public.booking_artists ba
  join public.bookings b on b.id = ba.booking_id
  where b.availability_id = new.id;

  if new.desired_artist_count < confirmed then
    raise exception 'desired_below_confirmed'
      using hint = format('%s acts are already confirmed.', confirmed);
  end if;

  new.status := case
    when confirmed = 0 then 'open'
    when confirmed >= new.desired_artist_count then 'filled'
    else 'partially_filled'
  end::public.availability_status;
  return new;
end;
$$;

create trigger availabilities_sync_status
  before insert or update on public.availabilities
  for each row execute function public.sync_availability_status();

-- When the lineup changes, touch the Call so the trigger above recomputes it.
create function public.touch_availability_from_lineup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.availabilities a set updated_at = now()
  from public.bookings b
  where b.id = coalesce(new.booking_id, old.booking_id) and a.id = b.availability_id;
  return null;
end;
$$;

create trigger booking_artists_touch_availability
  after insert or delete on public.booking_artists
  for each row execute function public.touch_availability_from_lineup();

-- ---------------------------------------------------------------------------
-- Booking-loop functions (the only way to change an application's status)
-- ---------------------------------------------------------------------------

-- Set the role once, for sign-ups that couldn't pass it in the metadata.
create function public.choose_role(p_role public.user_role) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set role = p_role where id = auth.uid() and role is null;
  if not found then
    raise exception 'role_already_set';
  end if;
end;
$$;

-- Artist applies to an open Call. Re-applying after withdrawing reopens the
-- same application.
create function public.apply_to_call(
  p_availability uuid,
  p_performing_as public.performing_as default 'full_band',
  p_lineup jsonb default null,
  p_note text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.my_artist_id();
  app_id uuid;
begin
  if me is null then
    raise exception 'not_an_artist';
  end if;

  if not exists (
    select 1 from public.availabilities
    where id = p_availability and status in ('open', 'partially_filled') and date >= current_date
  ) then
    raise exception 'call_not_open';
  end if;

  insert into public.applications (availability_id, artist_id, performing_as, lineup, note)
  values (p_availability, me, p_performing_as, p_lineup, p_note)
  on conflict (availability_id, artist_id) do update
    set status = 'pending', venue_confirmed = false, artist_confirmed = false,
        performing_as = excluded.performing_as, lineup = excluded.lineup,
        note = excluded.note, decided_at = null
    where public.applications.status = 'withdrawn'
  returning id into app_id;

  if app_id is null then
    raise exception 'already_applied';
  end if;
  return app_id;
end;
$$;

-- Artist withdraws before the act is confirmed. Leaving a confirmed gig is a
-- cancellation, which isn't designed yet: the artist contacts the venue.
create function public.withdraw_application(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_artist(p_application) then
    raise exception 'not_your_application';
  end if;

  update public.applications
  set status = 'withdrawn', venue_confirmed = false, artist_confirmed = false, decided_at = now()
  where id = p_application and status in ('pending', 'retained');
  if not found then
    raise exception 'cannot_withdraw';
  end if;
end;
$$;

-- Venue shortlists ("retained"). Commits to nothing; opens messaging both ways.
create function public.shortlist_application(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications set status = 'retained'
  where id = p_application and status = 'pending';
  if not found then
    raise exception 'not_pending';
  end if;
end;
$$;

-- Venue moves an application to "Not selected".
create function public.decline_application(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications
  set status = 'declined', venue_confirmed = false, artist_confirmed = false, decided_at = now()
  where id = p_application and status in ('pending', 'retained');
  if not found then
    raise exception 'cannot_decline';
  end if;
end;
$$;

-- Undo for "Not selected" (the Undo toast): back to pending.
create function public.undo_decline(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications set status = 'pending', decided_at = null
  where id = p_application and status = 'declined';
  if not found then
    raise exception 'not_declined';
  end if;
end;
$$;

-- Either side confirms on its own, in either order. When both have, the act
-- is confirmed: the application becomes `accepted`, the Call's booking is
-- created if it's the first act, and the act joins the lineup.
-- Returns the application's status after the call.
create function public.confirm_application(p_application uuid) returns public.application_status
language plpgsql security definer set search_path = '' as $$
declare
  app public.applications;
  as_venue boolean := public.is_application_venue(p_application);
  as_artist boolean := public.is_application_artist(p_application);
  wanted smallint;
  confirmed integer;
  booking uuid;
begin
  if not (as_venue or as_artist) then
    raise exception 'not_your_application';
  end if;

  select * into app from public.applications where id = p_application for update;
  if app.status <> 'retained' then
    raise exception 'not_shortlisted' using hint = 'Only shortlisted acts can be confirmed.';
  end if;

  -- Lock the Call so two confirmations can't take the last slot at once.
  select desired_artist_count into wanted
  from public.availabilities where id = app.availability_id and status <> 'cancelled'
  for update;
  if not found then
    raise exception 'call_cancelled';
  end if;

  if as_venue then app.venue_confirmed := true; end if;
  if as_artist then app.artist_confirmed := true; end if;

  if app.venue_confirmed and app.artist_confirmed then
    select count(*) into confirmed
    from public.booking_artists ba join public.bookings b on b.id = ba.booking_id
    where b.availability_id = app.availability_id;

    if confirmed >= wanted then
      -- The venue sees "All 3 slots are filled. Raise acts wanted to 4?"
      raise exception 'lineup_full' using hint = format('%s of %s acts confirmed.', confirmed, wanted);
    end if;

    insert into public.bookings (availability_id) values (app.availability_id)
    on conflict (availability_id) do nothing;
    select id into booking from public.bookings where availability_id = app.availability_id;

    update public.applications
    set venue_confirmed = true, artist_confirmed = true, status = 'accepted', decided_at = now()
    where id = p_application;

    insert into public.booking_artists (booking_id, artist_id, application_id, set_order)
    values (booking, app.artist_id, app.id, confirmed + 1);

    return 'accepted';
  end if;

  update public.applications
  set venue_confirmed = app.venue_confirmed, artist_confirmed = app.artist_confirmed
  where id = p_application;
  return 'retained';
end;
$$;

-- An artist on the bill recommends another artist for this Call. Nothing is
-- shown to the recommended artist until the venue approves.
create function public.recommend_artist(p_availability uuid, p_artist uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.my_artist_id();
  rec_id uuid;
begin
  if me is null or not public.is_on_booking(p_availability) then
    raise exception 'not_on_this_bill';
  end if;
  if not public.is_listed(p_availability) then
    raise exception 'no_open_slot';
  end if;

  insert into public.recommendations (availability_id, recommended_artist_id, recommended_by_artist_id)
  values (p_availability, p_artist, me)
  returning id into rec_id;
  return rec_id;
end;
$$;

-- Venue approves or dismisses a recommendation. Approving proposes the slot:
-- a new application starts shortlisted with the venue already confirmed, or an
-- existing one just records who referred them.
create function public.review_recommendation(p_recommendation uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  rec public.recommendations;
  app_id uuid;
begin
  select * into rec from public.recommendations where id = p_recommendation for update;
  if not found or not public.owns_availability(rec.availability_id) then
    raise exception 'not_your_call';
  end if;
  if rec.status <> 'pending_review' then
    raise exception 'already_reviewed';
  end if;

  if not p_approve then
    update public.recommendations set status = 'dismissed', reviewed_at = now() where id = rec.id;
    return;
  end if;

  select id into app_id from public.applications
  where availability_id = rec.availability_id and artist_id = rec.recommended_artist_id;

  if app_id is null then
    insert into public.applications (
      availability_id, artist_id, status, initiated_by, venue_confirmed, referred_by_artist_id
    ) values (
      rec.availability_id, rec.recommended_artist_id, 'retained', 'venue', true, rec.recommended_by_artist_id
    ) returning id into app_id;
  else
    update public.applications set referred_by_artist_id = rec.recommended_by_artist_id where id = app_id;
  end if;

  update public.recommendations
  set status = 'approved', reviewed_at = now(), application_id = app_id
  where id = rec.id;
end;
$$;

-- Mark the other side's messages in a thread as read.
create function public.mark_thread_read(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.is_application_venue(p_application) then
    update public.messages set read_at = now()
    where application_id = p_application and sender = 'artist' and read_at is null;
  elsif public.is_application_artist(p_application) then
    update public.messages set read_at = now()
    where application_id = p_application and sender = 'venue' and read_at is null;
  else
    raise exception 'not_your_application';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.venue_profiles enable row level security;
alter table public.artist_profiles enable row level security;
alter table public.genre_tags enable row level security;
alter table public.equipment_tags enable row level security;
alter table public.venue_equipment enable row level security;
alter table public.artist_genres enable row level security;
alter table public.artist_backline_requirements enable row level security;
alter table public.availabilities enable row level security;
alter table public.availability_genres enable row level security;
alter table public.applications enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_artists enable row level security;
alter table public.messages enable row level security;
alter table public.follows enable row level security;
alter table public.artist_follows enable row level security;
alter table public.recommendations enable row level security;

-- Profiles: you see your own row. Role is set by sign-up or choose_role().
create policy "own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

-- Venue and artist profiles are visible to every logged-in user (artists
-- browse venues, venues review artists). Only the owner edits.
create policy "profiles are visible" on public.venue_profiles
  for select to authenticated using (true);
create policy "venues create their profile" on public.venue_profiles
  for insert to authenticated with check (user_id = auth.uid() and public.my_role() = 'venue');
create policy "venues edit their profile" on public.venue_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "profiles are visible" on public.artist_profiles
  for select to authenticated using (true);
create policy "artists create their profile" on public.artist_profiles
  for insert to authenticated with check (user_id = auth.uid() and public.my_role() = 'artist');
create policy "artists edit their profile" on public.artist_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Taxonomies are read-only.
create policy "tags are visible" on public.genre_tags for select to authenticated using (true);
create policy "tags are visible" on public.equipment_tags for select to authenticated using (true);

-- Tag links: visible to all, edited by the owner.
create policy "visible" on public.venue_equipment for select to authenticated using (true);
create policy "owner adds" on public.venue_equipment
  for insert to authenticated with check (venue_id = public.my_venue_id());
create policy "owner removes" on public.venue_equipment
  for delete to authenticated using (venue_id = public.my_venue_id());

create policy "visible" on public.artist_genres for select to authenticated using (true);
create policy "owner adds" on public.artist_genres
  for insert to authenticated with check (artist_id = public.my_artist_id());
create policy "owner removes" on public.artist_genres
  for delete to authenticated using (artist_id = public.my_artist_id());

create policy "visible" on public.artist_backline_requirements for select to authenticated using (true);
create policy "owner adds" on public.artist_backline_requirements
  for insert to authenticated with check (artist_id = public.my_artist_id());
create policy "owner removes" on public.artist_backline_requirements
  for delete to authenticated using (artist_id = public.my_artist_id());

-- Calls: listed and filled Calls are visible to all; a cancelled one only to
-- its venue and the artists who applied (they see a "cancelled" banner).
-- Venues create and edit their own; they cancel instead of deleting.
create policy "calls are visible" on public.availabilities
  for select to authenticated
  using (status <> 'cancelled' or venue_id = public.my_venue_id() or public.has_applied(id));
create policy "venues post calls" on public.availabilities
  for insert to authenticated with check (venue_id = public.my_venue_id());
create policy "venues edit their calls" on public.availabilities
  for update to authenticated
  using (venue_id = public.my_venue_id()) with check (venue_id = public.my_venue_id());

create policy "visible" on public.availability_genres for select to authenticated using (true);
create policy "venue adds" on public.availability_genres
  for insert to authenticated with check (public.owns_availability(availability_id));
create policy "venue removes" on public.availability_genres
  for delete to authenticated using (public.owns_availability(availability_id));

-- Applications: the artist who applied and the Call's venue. No direct writes.
create policy "artist and venue see the application" on public.applications
  for select to authenticated
  using (artist_id = public.my_artist_id() or public.owns_availability(availability_id));

-- Bookings and lineup: the venue, the confirmed acts, and anyone looking at a
-- Call that still has open slots ("who else is on this bill").
create policy "booking is visible" on public.bookings
  for select to authenticated
  using (
    public.owns_availability(availability_id)
    or public.is_on_booking(availability_id)
    or public.is_listed(availability_id)
  );

create policy "lineup is visible" on public.booking_artists
  for select to authenticated
  using (exists (
    select 1 from public.bookings b
    where b.id = booking_id
      and (public.owns_availability(b.availability_id)
           or public.is_on_booking(b.availability_id)
           or public.is_listed(b.availability_id))
  ));
-- The venue sets the running order and times (column grants below limit what).
create policy "venue sets the running order" on public.booking_artists
  for update to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id and public.owns_availability(b.availability_id)))
  with check (exists (select 1 from public.bookings b where b.id = booking_id and public.owns_availability(b.availability_id)));

-- Messages: private to the artist and the venue on that application.
create policy "thread is private" on public.messages
  for select to authenticated
  using (public.is_application_artist(application_id) or public.is_application_venue(application_id));
create policy "send by the messaging rule" on public.messages
  for insert to authenticated
  with check (
    sender_user_id = auth.uid()
    and read_at is null
    and public.can_send_message(application_id, sender)
  );

-- Follows.
create policy "artist sees their follows, venue sees its followers" on public.follows
  for select to authenticated
  using (artist_id = public.my_artist_id() or venue_id = public.my_venue_id());
create policy "artist follows" on public.follows
  for insert to authenticated with check (artist_id = public.my_artist_id());
create policy "artist unfollows" on public.follows
  for delete to authenticated using (artist_id = public.my_artist_id());

create policy "both artists see the follow" on public.artist_follows
  for select to authenticated
  using (follower_artist_id = public.my_artist_id() or followee_artist_id = public.my_artist_id());
create policy "artist follows an artist" on public.artist_follows
  for insert to authenticated with check (follower_artist_id = public.my_artist_id());
create policy "artist unfollows an artist" on public.artist_follows
  for delete to authenticated using (follower_artist_id = public.my_artist_id());

-- Recommendations: the recommender and the venue. The recommended artist
-- doesn't see it (they see an application if the venue approves).
create policy "recommender and venue" on public.recommendations
  for select to authenticated
  using (recommended_by_artist_id = public.my_artist_id() or public.owns_availability(availability_id));

-- Logged-out visitors can browse open Calls and the venues behind them, to
-- encourage signing up (decided 21 Nov 2026). They see nothing about artists,
-- applications, lineups or messages. These policies use plain conditions, no
-- helper functions, so `anon` needs no execute rights.
create policy "visitors see open calls" on public.availabilities
  for select to anon
  using (status in ('open', 'partially_filled') and date >= current_date);
create policy "visitors see the genres wanted" on public.availability_genres
  for select to anon
  using (exists (
    select 1 from public.availabilities a
    where a.id = availability_id and a.status in ('open', 'partially_filled') and a.date >= current_date
  ));
create policy "visitors see venues" on public.venue_profiles for select to anon using (true);
create policy "visitors see venue equipment" on public.venue_equipment for select to anon using (true);
create policy "visitors see tags" on public.genre_tags for select to anon using (true);
create policy "visitors see tags" on public.equipment_tags for select to anon using (true);

-- ---------------------------------------------------------------------------
-- Grants (this project doesn't grant new tables to API roles automatically)
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon;
grant select on
  public.availabilities, public.availability_genres, public.venue_profiles,
  public.venue_equipment, public.genre_tags, public.equipment_tags
to anon;

grant select on
  public.profiles, public.venue_profiles, public.artist_profiles,
  public.genre_tags, public.equipment_tags,
  public.venue_equipment, public.artist_genres, public.artist_backline_requirements,
  public.availabilities, public.availability_genres,
  public.applications, public.bookings, public.booking_artists,
  public.messages, public.follows, public.artist_follows, public.recommendations
to authenticated;

grant insert, update on public.venue_profiles, public.artist_profiles to authenticated;
grant insert, delete on
  public.venue_equipment, public.artist_genres, public.artist_backline_requirements,
  public.availability_genres, public.follows, public.artist_follows
to authenticated;
grant insert, update on public.availabilities to authenticated;
grant update (set_time, soundcheck_time, set_order) on public.booking_artists to authenticated;
grant insert on public.messages to authenticated;

-- The waitlist keeps its own grants (service_role only); the server role also
-- gets the app tables for admin jobs and emails.
grant select, insert, update, delete on all tables in schema public to service_role;

-- Functions: Postgres lets everyone execute new functions by default. Close
-- that, then open the ones the app calls.
revoke execute on all functions in schema public from public, anon;

grant execute on function
  public.choose_role(public.user_role),
  public.apply_to_call(uuid, public.performing_as, jsonb, text),
  public.withdraw_application(uuid),
  public.shortlist_application(uuid),
  public.decline_application(uuid),
  public.undo_decline(uuid),
  public.confirm_application(uuid),
  public.recommend_artist(uuid, uuid),
  public.review_recommendation(uuid, boolean),
  public.mark_thread_read(uuid),
  -- Used inside policies, so the role evaluating them needs execute too.
  public.my_role(), public.my_venue_id(), public.my_artist_id(),
  public.owns_availability(uuid), public.is_on_booking(uuid), public.has_applied(uuid),
  public.is_listed(uuid), public.is_application_artist(uuid), public.is_application_venue(uuid),
  public.can_send_message(uuid, public.message_sender)
to authenticated;
