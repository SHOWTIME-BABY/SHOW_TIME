-- Dropping out of a confirmed gig (decided 23 Nov 2026; Wonder: "Artist Drop
-- Out Sheet", "Venue Drop Out Notice").
--
-- Rules:
-- 1. A confirmed act can drop out any time before the gig. A reason and a
--    message are required; only the venue sees them (the message lands in that
--    application's thread).
-- 2. The act leaves the lineup; the Call goes back to needing acts (the lineup
--    trigger recomputes its status) and shows in artists' feeds again.
-- 3. The venue sees it in "Waiting on you"; the other acts only see an open slot.
-- 4. No penalty or public mark on the artist's profile for now.
-- 5. The application becomes `dropped_out` (not `withdrawn`), and can't be
--    reopened by applying again.

alter table public.applications
  add column dropped_out_at timestamptz,
  add column drop_out_reason text
    check (drop_out_reason in ('illness', 'member_unavailable', 'double_booked', 'other'));

comment on column public.applications.drop_out_reason is
  'Why a confirmed act dropped out (only the venue sees it): illness | member_unavailable | double_booked | other';

create function public.drop_out_of_gig(p_application uuid, p_reason text, p_message text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  msg text := btrim(coalesce(p_message, ''));
begin
  if not public.is_application_artist(p_application) then
    raise exception 'not_your_application';
  end if;
  if p_reason is null or p_reason not in ('illness', 'member_unavailable', 'double_booked', 'other') then
    raise exception 'invalid_reason';
  end if;
  if char_length(msg) = 0 then
    raise exception 'message_required';
  end if;
  if char_length(msg) > 1000 then
    raise exception 'message_too_long';
  end if;

  if not exists (
    select 1 from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    where ap.id = p_application and ap.status = 'accepted'
  ) then
    raise exception 'not_confirmed';
  end if;
  if not exists (
    select 1 from public.applications ap
    join public.availabilities a on a.id = ap.availability_id
    where ap.id = p_application and a.date >= current_date and a.status <> 'cancelled'
  ) then
    raise exception 'gig_over';
  end if;

  -- Off the bill: the lineup trigger reopens the Call.
  delete from public.booking_artists where application_id = p_application;

  update public.applications
  set status = 'dropped_out',
      venue_confirmed = false,
      artist_confirmed = false,
      dropped_out_at = now(),
      drop_out_reason = p_reason,
      decided_at = now()
  where id = p_application;

  -- The message goes to the venue, in the same thread as before.
  insert into public.messages (application_id, sender, sender_user_id, body)
  values (p_application, 'artist', auth.uid(), msg);
end;
$$;

-- Messaging: as before, plus an artist who dropped out can keep talking with
-- the venue in that thread (the venue's "Reply to The Low End").
create or replace function public.can_send_message(p_application uuid, p_sender public.message_sender) returns boolean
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
          ap.status in ('retained', 'accepted', 'dropped_out')
          or (ap.status = 'pending' and exists (
            select 1 from public.messages m where m.application_id = ap.id and m.sender = 'venue'
          ))
        )
    )
  end
$$;

revoke execute on function public.drop_out_of_gig(uuid, text, text) from public, anon;
grant execute on function public.drop_out_of_gig(uuid, text, text) to authenticated;
