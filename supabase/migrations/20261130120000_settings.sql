-- Settings (designed in Wonder and approved 30 Nov 2026): what belongs to the person signed in,
-- not to the venue or the act (those stay on the profiles, contacts for the night included).
--
-- - Language: profiles.locale already exists; the person can now change it.
-- - The daily email ("Email me what I missed"): profiles.email_digest, on by default.
-- - Notifications: one switch per kind. Only the kinds someone turned off are stored
--   (muted_notifications), so new kinds start on. Three kinds can't be turned off because missing
--   them costs a night: an act dropped out (venue), you're on the lineup and a Call was cancelled
--   (artist). A muted kind is never written, so it's neither in Notifications nor in the email.
-- - Deleting an account: prepare_account_deletion() cancels what involves other people first
--   (the venue's upcoming Calls; the act's upcoming gigs and open applications), so they're told
--   through the usual notifications. The server then deletes the auth user with the service role,
--   which removes everything else by cascade.

alter table public.profiles add column email_digest boolean not null default true;

create policy "update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant update (locale, email_digest) on public.profiles to authenticated;

create table public.muted_notifications (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.notification_kind not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind),
  constraint always_on check (kind not in ('dropped_out', 'confirmed', 'cancelled'))
);

alter table public.muted_notifications enable row level security;

create policy "my muted kinds" on public.muted_notifications
  for select to authenticated using (user_id = auth.uid());
create policy "mute for myself" on public.muted_notifications
  for insert to authenticated with check (user_id = auth.uid());
create policy "unmute for myself" on public.muted_notifications
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, delete on public.muted_notifications to authenticated;

-- Every notification goes through this trigger (notify() and the triggers that insert several
-- recipients at once): a kind the recipient turned off is dropped before it's written.
create function public.skip_muted_notification() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.muted_notifications m where m.user_id = new.recipient_user_id and m.kind = new.kind) then
    return null;
  end if;
  return new;
end;
$$;

revoke execute on function public.skip_muted_notification() from public, anon, authenticated;

create trigger notifications_skip_muted
  before insert on public.notifications
  for each row execute function public.skip_muted_notification();

-- Before deleting an account: tell the people it involves.
create function public.prepare_account_deletion() returns void
language plpgsql security definer set search_path = '' as $$
declare
  me_venue uuid := public.my_venue_id();
  me_artist uuid := public.my_artist_id();
  app record;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;

  if me_venue is not null then
    -- Applicants and acts on the lineup get "cancelled" from the Call trigger.
    update public.availabilities set status = 'cancelled'
    where venue_id = me_venue and date >= current_date and status <> 'cancelled';
  end if;

  if me_artist is not null then
    for app in
      select ap.id, ap.status from public.applications ap
      join public.availabilities a on a.id = ap.availability_id
      where ap.artist_id = me_artist and a.date >= current_date and a.status <> 'cancelled'
        and ap.status in ('pending', 'retained', 'accepted')
    loop
      if app.status = 'accepted' then
        -- Off the lineup: the venue is told the act dropped out and the Call reopens.
        delete from public.booking_artists where application_id = app.id;
        update public.applications
        set status = 'dropped_out', venue_confirmed = false, artist_confirmed = false,
            dropped_out_at = now(), drop_out_reason = 'other', decided_at = now()
        where id = app.id;
      else
        update public.applications
        set status = 'withdrawn', venue_confirmed = false, artist_confirmed = false, decided_at = now()
        where id = app.id;
      end if;
    end loop;
  end if;
end;
$$;

revoke execute on function public.prepare_account_deletion() from public, anon;
grant execute on function public.prepare_account_deletion() to authenticated;
