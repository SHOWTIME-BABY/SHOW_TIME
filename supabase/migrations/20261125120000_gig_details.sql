-- Gig details (decided 25 Nov 2026, from the artist Gig page; Wonder: "Artist Gig Page").
--
-- 1. venue_profiles.load_in_notes: how acts get in ("side door, rue Lacuée").
-- 2. venue_contacts: people a venue keeps on file (name, role, phone). A Call
--    attaches one as its contact for the night (availabilities.night_contact_id),
--    and the venue can switch it per Call. Only the venue and the acts confirmed
--    on that Call can read a contact: phone numbers aren't public.
-- 3. availabilities.pay_timing: when the acts get paid (on the night, or after).
-- 4. artist_profiles.video_links: YouTube / Vimeo videos, shown before photos.

alter table public.venue_profiles
  add column load_in_notes text check (char_length(load_in_notes) <= 300);

create table public.venue_contacts (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venue_profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  role text check (char_length(role) <= 80), -- "Sound engineer", "Bar manager"
  phone text check (char_length(phone) <= 40),
  created_at timestamptz not null default now(),
  unique (id, venue_id)
);

create index venue_contacts_venue_idx on public.venue_contacts (venue_id);

alter table public.availabilities
  add column night_contact_id uuid,
  add column pay_timing text check (pay_timing in ('on_the_night', 'after_the_night')),
  -- The contact must be one of this venue's; deleting it just clears the Call's contact.
  add constraint availabilities_night_contact_fk foreign key (night_contact_id, venue_id)
    references public.venue_contacts (id, venue_id) on delete set null (night_contact_id);

alter table public.artist_profiles
  -- [{ "provider": "youtube" | "vimeo", "url": "…" }]
  add column video_links jsonb not null default '[]' check (jsonb_typeof(video_links) = 'array');

-- A contact is readable by its venue, and by acts confirmed on a Call it's attached to.
create function public.can_read_contact(p_contact uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.availabilities a
    where a.night_contact_id = p_contact and public.is_on_booking(a.id)
  );
$$;

alter table public.venue_contacts enable row level security;

create policy "venue and confirmed acts" on public.venue_contacts
  for select to authenticated
  using (venue_id = public.my_venue_id() or public.can_read_contact(id));
create policy "venue adds" on public.venue_contacts
  for insert to authenticated with check (venue_id = public.my_venue_id());
create policy "venue edits" on public.venue_contacts
  for update to authenticated using (venue_id = public.my_venue_id()) with check (venue_id = public.my_venue_id());
create policy "venue removes" on public.venue_contacts
  for delete to authenticated using (venue_id = public.my_venue_id());

grant select, insert, update, delete on public.venue_contacts to authenticated;
grant select, insert, update, delete on public.venue_contacts to service_role;
revoke execute on function public.can_read_contact(uuid) from public, anon;
grant execute on function public.can_read_contact(uuid) to authenticated;
