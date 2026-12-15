-- The booking loop on real data (sprint 4, 12 Dec 2026): Undo for every decision the venue takes in
-- Applicants. The screen offers Undo for a few seconds after Shortlist, Not selected and Confirm, but
-- the database only had undo_decline. Each Undo below is the venue's, puts the application back the
-- way it was, and takes back the notice the decision sent if the act hasn't opened it yet, so a
-- slip of the finger doesn't tell an act "shortlisted" or "not selected".
--
-- 1. undo_shortlist: shortlisted → pending, while neither side has confirmed.
-- 2. withdraw_offer: the venue takes back its "Confirm" while the act hasn't said yes yet (once both
--    have, the act is on the bill and leaving it is a drop-out, not an Undo).
-- 3. undo_decline gets p_shortlisted: Not selected on a shortlisted act goes back to shortlisted
--    without telling the act "shortlisted" a second time. Without it, it goes back to pending as
--    before. The venue's earlier "Confirm" isn't restored: the venue confirms again.

-- Takes back an unread notice of `p_kind` about this application, sent in the last 15 minutes.
create function public.take_back_notice(p_application uuid, p_kind public.notification_kind) returns void
language sql security definer set search_path = '' as $$
  delete from public.notifications
  where application_id = p_application and kind = p_kind and read_at is null
    and created_at > now() - interval '15 minutes';
$$;

revoke execute on function public.take_back_notice(uuid, public.notification_kind) from public, anon, authenticated;

create function public.undo_shortlist(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications set status = 'pending', decided_at = null
  where id = p_application and status = 'retained' and not venue_confirmed and not artist_confirmed
    and initiated_by = 'artist';
  if not found then
    raise exception 'cannot_undo';
  end if;
  perform public.take_back_notice(p_application, 'shortlisted');
end;
$$;

create function public.withdraw_offer(p_application uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications set venue_confirmed = false
  where id = p_application and status = 'retained' and venue_confirmed and not artist_confirmed
    and initiated_by = 'artist';
  if not found then
    raise exception 'cannot_undo';
  end if;
end;
$$;

drop function public.undo_decline(uuid);

create function public.undo_decline(p_application uuid, p_shortlisted boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_application_venue(p_application) then
    raise exception 'not_your_call';
  end if;

  update public.applications
  set status = case when p_shortlisted then 'retained' else 'pending' end::public.application_status,
      decided_at = null
  where id = p_application and status = 'declined';
  if not found then
    raise exception 'not_declined';
  end if;
  perform public.take_back_notice(p_application, 'not_selected');
end;
$$;

revoke execute on function public.undo_shortlist(uuid), public.withdraw_offer(uuid), public.undo_decline(uuid, boolean) from public, anon;
grant execute on function public.undo_shortlist(uuid), public.withdraw_offer(uuid), public.undo_decline(uuid, boolean) to authenticated;
