-- Notifications (docs/data-model.md → Notification): news for artists and venues, created by the
-- database when something happens, so nobody can send arbitrary notifications to someone else.
-- What needs the venue (Waiting on you) is worked out from the data and isn't stored here.
--
-- 1. The table: one row per person per event, read_at set when read. Each person reads and marks
--    only their own; nobody inserts or deletes through the API.
-- 2. Triggers on applications, messages, availabilities and recommendations create them. They fire
--    on any update and compare statuses: a Call's status is often changed by another trigger
--    (sync_availability_status), which an "update of status" trigger would miss.
-- 3. run_daily_notifications(), to schedule once a day (Supabase Cron, service role): "applications
--    close tomorrow", "applications closed", and deleting notifications older than 30 days.

create type public.notification_kind as enum (
  -- artist
  'shortlisted', 'message', 'confirmed', 'new_call', 'closing_soon', 'proposal', 'not_selected', 'cancelled',
  -- venue
  'applied', 'withdrew', 'recommended', 'act_confirmed', 'dropped_out', 'lineup_complete', 'applications_closed'
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.notification_kind not null,
  availability_id uuid references public.availabilities (id) on delete cascade,
  application_id uuid references public.applications (id) on delete cascade,
  message_id uuid references public.messages (id) on delete cascade,
  -- The act it's about (applied, withdrew, confirmed…) and who recommended it.
  actor_artist_id uuid references public.artist_profiles (id) on delete set null,
  referred_by_artist_id uuid references public.artist_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index notifications_recipient_idx on public.notifications (recipient_user_id, created_at desc);
-- The daily job can run twice without sending the same deadline notice twice.
create unique index notifications_deadline_once_idx on public.notifications (recipient_user_id, kind, availability_id)
  where kind in ('closing_soon', 'applications_closed');

alter table public.notifications enable row level security;

grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy "Read your own notifications" on public.notifications
  for select to authenticated using (recipient_user_id = auth.uid());

create policy "Mark your own notifications read" on public.notifications
  for update to authenticated using (recipient_user_id = auth.uid()) with check (recipient_user_id = auth.uid());

-- "Mark all as read".
create function public.mark_all_notifications_read() returns void
language sql set search_path = '' as $$
  update public.notifications set read_at = now() where recipient_user_id = auth.uid() and read_at is null;
$$;

revoke execute on function public.mark_all_notifications_read() from public, anon;
grant execute on function public.mark_all_notifications_read() to authenticated;

-- ---------------------------------------------------------------------------
-- Who to tell
-- ---------------------------------------------------------------------------

create function public.venue_user_of(p_availability uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select vp.user_id from public.availabilities a join public.venue_profiles vp on vp.id = a.venue_id where a.id = p_availability;
$$;

create function public.artist_user_of(p_artist uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select user_id from public.artist_profiles where id = p_artist;
$$;

revoke execute on function public.venue_user_of(uuid) from public, anon, authenticated;
revoke execute on function public.artist_user_of(uuid) from public, anon, authenticated;

create function public.notify(
  p_recipient uuid,
  p_kind public.notification_kind,
  p_availability uuid,
  p_application uuid default null,
  p_actor uuid default null,
  p_referred_by uuid default null,
  p_message uuid default null
) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (recipient_user_id, kind, availability_id, application_id, actor_artist_id, referred_by_artist_id, message_id)
  select p_recipient, p_kind, p_availability, p_application, p_actor, p_referred_by, p_message
  where p_recipient is not null;
$$;

revoke execute on function public.notify(uuid, public.notification_kind, uuid, uuid, uuid, uuid, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Applications: applied, proposal, shortlisted, confirmed, not selected, withdrew, dropped out
-- ---------------------------------------------------------------------------

create function public.notify_application_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  venue_user uuid := public.venue_user_of(new.availability_id);
  artist_user uuid := public.artist_user_of(new.artist_id);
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
      -- Re-applying after withdrawing (apply_to_call reuses the row).
      if old.status = 'withdrawn' then
        perform public.notify(venue_user, 'applied', new.availability_id, new.id, new.artist_id);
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
      perform public.notify(venue_user, 'withdrew', new.availability_id, new.id, new.artist_id);
    when 'dropped_out' then
      perform public.notify(venue_user, 'dropped_out', new.availability_id, new.id, new.artist_id);
    else
      null;
  end case;
  return new;
end;
$$;

create trigger applications_notify
  after insert or update on public.applications
  for each row execute function public.notify_application_change();

-- ---------------------------------------------------------------------------
-- Messages: the act hears when the venue writes (the venue's unread replies are counted in Inbox)
-- ---------------------------------------------------------------------------

create function public.notify_new_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  app record;
begin
  if new.sender <> 'venue' then
    return new;
  end if;
  select availability_id, artist_id into app from public.applications where id = new.application_id;
  perform public.notify(public.artist_user_of(app.artist_id), 'message', app.availability_id, new.application_id, null, null, new.id);
  return new;
end;
$$;

create trigger messages_notify
  after insert on public.messages
  for each row execute function public.notify_new_message();

-- ---------------------------------------------------------------------------
-- Calls: new Call for followers, lineup complete for the venue, cancelled for the acts on it
-- ---------------------------------------------------------------------------

create function public.notify_call_change() returns trigger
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
    -- Everyone still in the running or on the bill; not those who withdrew, dropped out or weren't picked.
    insert into public.notifications (recipient_user_id, kind, availability_id, application_id)
    select ap.user_id, 'cancelled', new.id, a.id
    from public.applications a join public.artist_profiles ap on ap.id = a.artist_id
    where a.availability_id = new.id and a.status in ('pending', 'retained', 'accepted');
  end if;
  return new;
end;
$$;

create trigger availabilities_notify
  after insert or update on public.availabilities
  for each row execute function public.notify_call_change();

-- ---------------------------------------------------------------------------
-- Recommendations: the venue hears about the candidate (the recommended act doesn't, yet)
-- ---------------------------------------------------------------------------

create function public.notify_recommendation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.notify(public.venue_user_of(new.availability_id), 'recommended', new.availability_id, null, new.recommended_artist_id, new.recommended_by_artist_id);
  return new;
end;
$$;

create trigger recommendations_notify
  after insert on public.recommendations
  for each row execute function public.notify_recommendation();

revoke execute on function public.notify_application_change() from public, anon, authenticated;
revoke execute on function public.notify_new_message() from public, anon, authenticated;
revoke execute on function public.notify_call_change() from public, anon, authenticated;
revoke execute on function public.notify_recommendation() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Daily: deadlines and the 30-day clean-up. Schedule with Supabase Cron, e.g. every day at 09:00:
--   select cron.schedule('notifications-daily', '0 9 * * *', 'select public.run_daily_notifications()');
-- ---------------------------------------------------------------------------

create function public.run_daily_notifications() returns void
language plpgsql security definer set search_path = '' as $$
begin
  -- Applications close within the next day: artists who follow the venue and haven't applied.
  insert into public.notifications (recipient_user_id, kind, availability_id)
  select ap.user_id, 'closing_soon', c.id
  from public.availabilities c
  join public.follows f on f.venue_id = c.venue_id
  join public.artist_profiles ap on ap.id = f.artist_id
  where c.status in ('open', 'partially_filled')
    and c.applications_close_at > now() and c.applications_close_at <= now() + interval '1 day'
    and not exists (select 1 from public.applications a where a.availability_id = c.id and a.artist_id = f.artist_id)
  on conflict (recipient_user_id, kind, availability_id) where kind in ('closing_soon', 'applications_closed') do nothing;

  -- Applications closed in the last two days: the venue, once.
  insert into public.notifications (recipient_user_id, kind, availability_id)
  select vp.user_id, 'applications_closed', c.id
  from public.availabilities c join public.venue_profiles vp on vp.id = c.venue_id
  where c.status <> 'cancelled'
    and c.applications_close_at <= now() and c.applications_close_at > now() - interval '2 days'
  on conflict (recipient_user_id, kind, availability_id) where kind in ('closing_soon', 'applications_closed') do nothing;

  -- Kept 30 days (the screens say so).
  delete from public.notifications where created_at < now() - interval '30 days';
end;
$$;

revoke execute on function public.run_daily_notifications() from public, anon, authenticated;
grant execute on function public.run_daily_notifications() to service_role;
