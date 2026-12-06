-- Past gigs with proof (decisions 28 Nov and 6 Dec 2026).
--
-- A past gig is a venue, its town and a date the act played there before Showtime. The act can add
-- the gig first and its proof later: a file (poster, screenshot of the venue's site or Instagram,
-- photo, video) in the private `past-gig-proofs` bucket, or a link. A daily job sends each gig
-- with proof to Claude, which checks act, venue and date and marks it valid, rejected (with a
-- reason) or unsure (a person decides). Partner venues always go to a person.
--
-- Who sees what:
-- - The act sees and edits all its own gigs, whatever their status.
-- - Other signed-in people (venues, other acts) see only `valid` ones.
-- - Visitors see none (no grant to anon).
-- - Only the server (service role: the check job, the team) sets status, reason and checked_at.
--
-- Status, set by the trigger below whenever the act adds or changes a gig:
--   waiting_for_proof  no proof yet
--   to_check           proof given; the next daily check picks it up
--   valid | rejected | unsure   set by the check (or a person)
-- Changing the venue, town, date or proof of a checked gig sends it back to be checked.
--
-- Replaces artist_profiles.previous_gigs (venue names only): those names become gigs waiting for
-- proof, without town or date, and the column is dropped.

create type public.past_gig_status as enum ('waiting_for_proof', 'to_check', 'valid', 'rejected', 'unsure');

create table public.past_gigs (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  venue_name text not null check (char_length(venue_name) between 1 and 120),
  -- Town and date are asked for every new gig; names carried over from previous_gigs have neither
  -- until the act fills them in.
  town text check (char_length(town) between 1 and 120),
  played_on date check (played_on >= date '1950-01-01'),
  -- A file in the `past-gig-proofs` bucket, always in the act's own folder: <artist id>/<file>.
  proof_path text,
  -- Or a link (the venue's post, an event page). https only: it may become an <a href>.
  proof_url text check (char_length(proof_url) <= 500 and proof_url ~ '^https://[^\s]+$'),
  status public.past_gig_status not null default 'waiting_for_proof',
  -- Why the check rejected it or was unsure, in a sentence the act can read.
  check_reason text check (char_length(check_reason) <= 500),
  -- `claude-…` (the model) or `team`.
  checked_by text check (char_length(checked_by) <= 80),
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint past_gigs_proof_path_check check (char_length(proof_path) <= 300 and split_part(proof_path, '/', 1) = artist_id::text and proof_path not like '%..%'),
  -- One proof per gig: a file or a link.
  constraint past_gigs_one_proof check (proof_path is null or proof_url is null),
  -- Proof is only checkable with a town and a date to match it against.
  constraint past_gigs_proof_needs_town_and_date check ((proof_path is null and proof_url is null) or (town is not null and played_on is not null))
);

create index past_gigs_artist on public.past_gigs (artist_id, played_on desc);
create index past_gigs_to_check on public.past_gigs (created_at) where status = 'to_check';

create trigger past_gigs_updated_at before update on public.past_gigs
  for each row execute function public.set_updated_at();

-- The act's changes decide the status; the check's verdict is only written by the server.
create function public.past_gig_status_from_act() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user not in ('authenticated', 'anon') then
    return new; -- the server (check job, team, this migration) sets status itself
  end if;
  if new.played_on > current_date then
    raise exception 'past_gig_in_future';
  end if;
  if tg_op = 'INSERT' then
    if (select count(*) from public.past_gigs where artist_id = new.artist_id) >= 50 then
      raise exception 'too_many_past_gigs';
    end if;
  elsif new.venue_name is not distinct from old.venue_name
    and new.town is not distinct from old.town
    and new.played_on is not distinct from old.played_on
    and new.proof_path is not distinct from old.proof_path
    and new.proof_url is not distinct from old.proof_url then
    return new; -- nothing the check looked at changed
  end if;
  new.status := case when new.proof_path is not null or new.proof_url is not null then 'to_check' else 'waiting_for_proof' end;
  new.check_reason := null;
  new.checked_by := null;
  new.checked_at := null;
  return new;
end;
$$;

create trigger past_gigs_status before insert or update on public.past_gigs
  for each row execute function public.past_gig_status_from_act();

alter table public.past_gigs enable row level security;

create policy "act sees its gigs, others see checked ones" on public.past_gigs
  for select to authenticated
  using (artist_id = public.my_artist_id() or status = 'valid');
create policy "act adds its gigs" on public.past_gigs
  for insert to authenticated with check (artist_id = public.my_artist_id());
create policy "act edits its gigs" on public.past_gigs
  for update to authenticated using (artist_id = public.my_artist_id()) with check (artist_id = public.my_artist_id());
create policy "act removes its gigs" on public.past_gigs
  for delete to authenticated using (artist_id = public.my_artist_id());

-- Column grants: the act never writes status, reason or checked_at (the trigger and the server do).
grant select, delete on public.past_gigs to authenticated;
grant insert (artist_id, venue_name, town, played_on, proof_path, proof_url) on public.past_gigs to authenticated;
grant update (venue_name, town, played_on, proof_path, proof_url) on public.past_gigs to authenticated;
grant select, insert, update, delete on public.past_gigs to service_role;

-- Proofs: private; only the act, in its own folder. The check job reads them with the service role.
-- Images, PDFs (a saved page) and short videos; 50 MB is the free plan's upload ceiling.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('past-gig-proofs', 'past-gig-proofs', false, 52428800, array[
    'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic',
    'application/pdf', 'video/mp4', 'video/quicktime', 'video/webm'
  ])
on conflict (id) do nothing;

create policy "act reads its gig proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'past-gig-proofs' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "act uploads its gig proofs" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'past-gig-proofs' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "act replaces its gig proofs" on storage.objects
  for update to authenticated
  using (bucket_id = 'past-gig-proofs' and public.storage_owner_folder(name) = public.my_artist_id()::text)
  with check (bucket_id = 'past-gig-proofs' and public.storage_owner_folder(name) = public.my_artist_id()::text);
create policy "act deletes its gig proofs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'past-gig-proofs' and public.storage_owner_folder(name) = public.my_artist_id()::text);

-- The names saved so far become gigs waiting for proof (one row per name, repeats dropped).
insert into public.past_gigs (artist_id, venue_name)
select distinct on (ap.id, lower(btrim(g.name))) ap.id, left(btrim(g.name), 120)
from public.artist_profiles ap
cross join lateral unnest(ap.previous_gigs) as g(name)
where btrim(g.name) <> '';

alter table public.artist_profiles drop column previous_gigs;
