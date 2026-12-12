-- Fixes from the Claude Security scan of 7 Dec 2026 (report CLAUDE-SECURITY-20261207-022024).
--
-- 1. Load-in notes were readable by everyone. The venue editor says only acts confirmed on a
--    Call see "how acts get in", but the column sat on venue_profiles, which visitors and every
--    signed-in user can read. Column grants now leave it out, and venue_load_in_notes() hands it
--    to the venue itself and to acts confirmed on one of its Calls. A column added to
--    venue_profiles later is NOT readable until it's granted here or in a later migration.
-- 2. A venue could read any act's rider by proposing that act a Call itself (a recommendation it
--    approves). A venue now reads a rider only when the act applied, or confirmed a proposal.
-- 3. A venue with a second artist account could send an act endless proposals and "Call
--    cancelled" notices (which can't be muted). A venue may now propose the same act at most 3
--    times a day, and "cancelled" only goes to acts who applied or confirmed.
-- 4. A checked past gig stayed valid after the act renamed itself. Renaming sends checked gigs
--    with proof back to be checked against the new name.
-- 5. A proof path could hold percent-encoded dots ("%2e%2e") that the check job's download would
--    turn into "..". A proof file name is now letters, digits, dots, dashes and underscores only.

-- 1. Load-in notes ------------------------------------------------------------------------------

revoke select on public.venue_profiles from anon, authenticated;
grant select (
  id, user_id, name, description, address, city, lat, lng, capacity, photos, social_links,
  created_at, updated_at, venue_type, capacity_range
) on public.venue_profiles to anon, authenticated;

create function public.venue_load_in_notes(p_venue uuid) returns text
language sql stable security definer set search_path = '' as $$
  select v.load_in_notes from public.venue_profiles v
  where v.id = p_venue and (
    v.user_id = auth.uid()
    or exists (select 1 from public.availabilities a where a.venue_id = v.id and public.is_on_booking(a.id))
  )
$$;

revoke execute on function public.venue_load_in_notes(uuid) from public, anon;
grant execute on function public.venue_load_in_notes(uuid) to authenticated;

-- 2. Riders ---------------------------------------------------------------------------------------

create or replace function public.venue_can_read_rider(p_artist text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    join public.venue_profiles v on v.id = a.venue_id
    where ap.artist_id::text = p_artist and ap.status <> 'withdrawn' and v.user_id = auth.uid()
      and (ap.initiated_by = 'artist' or ap.artist_confirmed)
  )
$$;

-- 3. Proposals and "cancelled" --------------------------------------------------------------------

create function public.limit_proposals() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.initiated_by = 'venue' and (
    select count(*) from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    where ap.artist_id = new.artist_id and ap.initiated_by = 'venue'
      and a.venue_id = (select venue_id from public.availabilities where id = new.availability_id)
      and ap.created_at > now() - interval '1 day'
  ) >= 3 then
    raise exception 'too_many_proposals';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_proposals() from public, anon, authenticated;

create trigger applications_limit_proposals before insert on public.applications
  for each row execute function public.limit_proposals();

create or replace function public.notify_call_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (recipient_user_id, kind, availability_id)
    select ap.user_id, 'new_call', new.id
    from public.follows f join public.artist_profiles ap on ap.id = f.artist_id
    where f.venue_id = new.venue_id;
    return new;
  end if;

  if new.status is not distinct from old.status then
    return new;
  end if;

  if new.status = 'filled' then
    perform public.notify(public.venue_user_of(new.id), 'lineup_complete', new.id);
  elsif new.status = 'cancelled' then
    -- Everyone still in the running or on the bill; not those who withdrew, dropped out or weren't
    -- picked, nor acts who were only proposed the Call and never said yes.
    insert into public.notifications (recipient_user_id, kind, availability_id, application_id)
    select ap.user_id, 'cancelled', new.id, a.id
    from public.applications a join public.artist_profiles ap on ap.id = a.artist_id
    where a.availability_id = new.id and a.status in ('pending', 'retained', 'accepted')
      and (a.initiated_by = 'artist' or a.artist_confirmed);
  end if;
  return new;
end;
$$;

-- 4. Renaming the act -----------------------------------------------------------------------------

create function public.recheck_past_gigs_on_rename() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.name is distinct from old.name then
    update public.past_gigs
    set status = 'to_check', check_reason = null, checked_by = null, checked_at = null
    where artist_id = new.id and status in ('valid', 'rejected', 'unsure')
      and (proof_path is not null or proof_url is not null);
  end if;
  return new;
end;
$$;

revoke execute on function public.recheck_past_gigs_on_rename() from public, anon, authenticated;

create trigger artist_profiles_recheck_past_gigs after update of name on public.artist_profiles
  for each row execute function public.recheck_past_gigs_on_rename();

-- 5. Proof paths ------------------------------------------------------------------------------------

alter table public.past_gigs drop constraint past_gigs_proof_path_check;
alter table public.past_gigs add constraint past_gigs_proof_path_check check (
  char_length(proof_path) <= 300
  and proof_path ~ ('^' || artist_id::text || '/[A-Za-z0-9_-][A-Za-z0-9._-]*$')
  and proof_path not like '%..%'
);

-- Low findings of the same scan ---------------------------------------------------------------------

-- 6. A valid past gig showed its proof (link, file path), the check's reason and who checked it to
--    every signed-in user. Others now read only what the profile shows; the act gets its own gigs
--    in full through my_past_gigs(). A column added to past_gigs later is NOT readable until it's
--    granted here or in a later migration.
revoke select on public.past_gigs from authenticated;
grant select (id, artist_id, venue_name, town, played_on, status, created_at, updated_at) on public.past_gigs to authenticated;

create function public.my_past_gigs() returns setof public.past_gigs
language sql stable security definer set search_path = '' as $$
  select * from public.past_gigs where artist_id = public.my_artist_id()
$$;

revoke execute on function public.my_past_gigs() from public, anon;
grant execute on function public.my_past_gigs() to authenticated;

-- 7. Senders could set created_at (and id) on their messages, backdating them. They now write
--    only what a message says; the database stamps the rest.
revoke insert on public.messages from authenticated;
grant insert (application_id, sender, sender_user_id, body) on public.messages to authenticated;
revoke insert on public.gig_chat_messages from authenticated;
grant insert (availability_id, sender_user_id, sender_artist_id, body) on public.gig_chat_messages to authenticated;

-- 8. An act applying and withdrawing in a loop sent the venue a notice each time. "Applied" and
--    "withdrew" now reach the venue at most twice a day per application (so one honest change of
--    mind still shows).
create or replace function public.notify_application_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  venue_user uuid := public.venue_user_of(new.availability_id);
  artist_user uuid := public.artist_user_of(new.artist_id);
  told_today boolean;
begin
  if tg_op = 'INSERT' then
    if new.initiated_by = 'venue' then
      -- A recommendation the venue approved: the act sees a proposal.
      perform public.notify(artist_user, 'proposal', new.availability_id, new.id, null, new.referred_by_artist_id);
    else
      perform public.notify(venue_user, 'applied', new.availability_id, new.id, new.artist_id);
    end if;
    return new;
  end if;

  if new.status is not distinct from old.status then
    return new;
  end if;

  case new.status
    when 'pending' then
      -- Re-applying after withdrawing (apply_to_call reuses the row): twice a day at most.
      if old.status = 'withdrawn' then
        select (
          select count(*) from public.notifications
          where application_id = new.id and kind = 'applied' and created_at > now() - interval '1 day'
        ) >= 2 into told_today;
        if not told_today then
          perform public.notify(venue_user, 'applied', new.availability_id, new.id, new.artist_id);
        end if;
      end if;
    when 'retained' then
      if old.status = 'pending' then
        perform public.notify(artist_user, 'shortlisted', new.availability_id, new.id);
      end if;
    when 'accepted' then
      perform public.notify(artist_user, 'confirmed', new.availability_id, new.id);
      perform public.notify(venue_user, 'act_confirmed', new.availability_id, new.id, new.artist_id);
    when 'declined' then
      perform public.notify(artist_user, 'not_selected', new.availability_id, new.id);
    when 'withdrawn' then
      select (
        select count(*) from public.notifications
        where application_id = new.id and kind = 'withdrew' and created_at > now() - interval '1 day'
      ) >= 2 into told_today;
      if not told_today then
        perform public.notify(venue_user, 'withdrew', new.availability_id, new.id, new.artist_id);
      end if;
    when 'dropped_out' then
      perform public.notify(venue_user, 'dropped_out', new.availability_id, new.id, new.artist_id);
    else
      null;
  end case;
  return new;
end;
$$;
