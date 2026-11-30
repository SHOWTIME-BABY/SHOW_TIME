-- A group chat per night (decision 29 Nov 2026, from review round 1 of 28 Nov): the venue can open
-- one chat with every act on the bill, for what concerns them all (load-in, the poster, who brings
-- the shared gear). Private threads (messages, per application) stay as they are.
--
-- - One chat per Call, so it lives on the availability, like the poster.
-- - The venue opens it by writing the first message; until then it doesn't exist for the acts.
-- - Who's in: the venue and the acts on the bill (booking_artists). An act confirmed later sees
--   the history; an act that drops out leaves the chat (it's off the bill).
-- - Nobody writes once the Call is cancelled.
-- - A new message notifies the others at most once a day per chat.

alter type public.notification_kind add value if not exists 'group_message';

create table public.gig_chat_messages (
  id uuid primary key default gen_random_uuid(),
  availability_id uuid not null references public.availabilities (id) on delete cascade,
  sender_user_id uuid not null references public.profiles (id) on delete cascade,
  -- The act writing; null when the venue writes.
  sender_artist_id uuid references public.artist_profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index gig_chat_messages_idx on public.gig_chat_messages (availability_id, created_at);

-- Where each person stopped reading (unread = messages from others after this).
create table public.gig_chat_reads (
  availability_id uuid not null references public.availabilities (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (availability_id, user_id)
);

-- The caller is in this Call's group chat: its venue, or an act on its bill.
create function public.in_gig_chat(p_availability uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.owns_availability(p_availability) or public.is_on_booking(p_availability)
$$;

-- The venue writes any time (its first message opens the chat); acts on the bill write once the
-- venue has opened it. Nobody writes on a cancelled Call.
create function public.can_write_gig_chat(p_availability uuid, p_artist uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.availabilities a where a.id = p_availability and a.status <> 'cancelled')
    and case
      when p_artist is null then public.owns_availability(p_availability)
      else p_artist = public.my_artist_id()
        and public.is_on_booking(p_availability)
        and exists (select 1 from public.gig_chat_messages m where m.availability_id = p_availability and m.sender_artist_id is null)
    end
$$;

revoke execute on function public.in_gig_chat(uuid) from public, anon;
revoke execute on function public.can_write_gig_chat(uuid, uuid) from public, anon;
grant execute on function public.in_gig_chat(uuid) to authenticated;
grant execute on function public.can_write_gig_chat(uuid, uuid) to authenticated;

alter table public.gig_chat_messages enable row level security;
alter table public.gig_chat_reads enable row level security;

create policy "the night's chat is for the venue and the bill" on public.gig_chat_messages
  for select to authenticated
  using (public.in_gig_chat(availability_id));
create policy "write by the group chat rule" on public.gig_chat_messages
  for insert to authenticated
  with check (sender_user_id = auth.uid() and public.can_write_gig_chat(availability_id, sender_artist_id));

grant select, insert on public.gig_chat_messages to authenticated;

create policy "my own read marker" on public.gig_chat_reads
  for select to authenticated
  using (user_id = auth.uid());

grant select on public.gig_chat_reads to authenticated;

-- Mark the chat as read up to now.
create function public.mark_gig_chat_read(p_availability uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.in_gig_chat(p_availability) then
    raise exception 'not_in_this_chat';
  end if;
  insert into public.gig_chat_reads (availability_id, user_id, last_read_at)
  values (p_availability, auth.uid(), now())
  on conflict (availability_id, user_id) do update set last_read_at = excluded.last_read_at;
end;
$$;

revoke execute on function public.mark_gig_chat_read(uuid) from public, anon;
grant execute on function public.mark_gig_chat_read(uuid) to authenticated;

-- Everyone in the chat but the writer hears about it, at most once a day per chat (review 29 Nov
-- 2026): a group chat is talk, and Notifications are for news. The unread dot and count in
-- Messages carry the rest (gig_chat_reads).
create function public.notify_gig_chat_message() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  recipient uuid;
begin
  for recipient in
    select public.venue_user_of(new.availability_id)
    union
    select ap.user_id from public.bookings b
    join public.booking_artists ba on ba.booking_id = b.id
    join public.artist_profiles ap on ap.id = ba.artist_id
    where b.availability_id = new.availability_id
  loop
    if recipient is distinct from new.sender_user_id and not exists (
      select 1 from public.notifications n
      where n.recipient_user_id = recipient and n.kind = 'group_message'
        and n.availability_id = new.availability_id and n.created_at > now() - interval '1 day'
    ) then
      perform public.notify(recipient, 'group_message', new.availability_id);
    end if;
  end loop;
  return new;
end;
$$;

revoke execute on function public.notify_gig_chat_message() from public, anon, authenticated;

create trigger gig_chat_messages_notify
  after insert on public.gig_chat_messages
  for each row execute function public.notify_gig_chat_message();
