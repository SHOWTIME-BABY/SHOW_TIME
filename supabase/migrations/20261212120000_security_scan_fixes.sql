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
