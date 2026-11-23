-- Application deadline on a Call (decided 23 Nov 2026, artist screens review).
-- The artist's Call page shows "10 days left · Applications close 5 Sept";
-- venues set it in Post a Call. Optional: no deadline = open until the date.

alter table public.availabilities
  add column applications_close_at timestamptz;

comment on column public.availabilities.applications_close_at is
  'When applications close (optional). After it, apply_to_call refuses; the Call stays visible.';

-- Same as before, plus: refuse once the deadline has passed.
create or replace function public.apply_to_call(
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

  if exists (
    select 1 from public.availabilities
    where id = p_availability and applications_close_at is not null and applications_close_at <= now()
  ) then
    raise exception 'applications_closed';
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

-- create or replace keeps existing grants; restate them so this file is clear on its own.
revoke execute on function public.apply_to_call(uuid, public.performing_as, jsonb, text) from public, anon;
grant execute on function public.apply_to_call(uuid, public.performing_as, jsonb, text) to authenticated;
