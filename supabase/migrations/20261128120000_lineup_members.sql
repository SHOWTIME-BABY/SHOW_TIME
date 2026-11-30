-- Lineup per member (decision 28 Nov 2026, docs/data-model.md → ArtistMember). An act describes
-- each member with their instruments, and each technical need can belong to a member, so changing
-- who plays a Call changes what that Call needs. Later this can generate a technical sheet.
--
-- 1. artist_members: one row per member (name, instruments, order).
-- 2. artist_backline_requirements gets an optional member_id: no member = the whole act needs it
--    (a PA); two members can each need the same thing (two guitar amps).
-- 3. application_members: who's coming on a Call. None listed = everyone.
-- 4. application_needs(application): what that Call needs, from the members coming.
-- artist_profiles.lineup and applications.lineup ({instrument, count} rows) are kept for now and
-- will be dropped once the screens read members.

create table public.artist_members (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  -- "Vocals", "Guitar": what this member plays, in their order of importance.
  instruments text[] not null check (cardinality(instruments) between 1 and 6),
  position smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (id, artist_id)
);

create index artist_members_artist_idx on public.artist_members (artist_id, position);

-- Needs: a surrogate key, so the same tag can be needed by the act and by several members.
alter table public.artist_backline_requirements
  drop constraint artist_backline_requirements_pkey,
  add column id uuid primary key default gen_random_uuid(),
  add column member_id uuid,
  add constraint artist_backline_requirements_member_fk foreign key (member_id, artist_id)
    references public.artist_members (id, artist_id) on delete cascade,
  add constraint artist_backline_requirements_once unique nulls not distinct (artist_id, equipment_tag_id, member_id);

-- Who's coming on a Call (the act confirms it when applying or confirming).
alter table public.applications add constraint applications_id_artist_unique unique (id, artist_id);

create table public.application_members (
  application_id uuid not null,
  artist_id uuid not null,
  member_id uuid not null,
  primary key (application_id, member_id),
  foreign key (application_id, artist_id) references public.applications (id, artist_id) on delete cascade,
  foreign key (member_id, artist_id) references public.artist_members (id, artist_id) on delete cascade
);

-- ---------------------------------------------------------------------------
-- Access
-- ---------------------------------------------------------------------------

alter table public.artist_members enable row level security;
alter table public.application_members enable row level security;

-- Members are part of the profile: visible to logged-in users, like the lineup and needs.
create policy "visible" on public.artist_members for select to authenticated using (true);
create policy "owner adds" on public.artist_members for insert to authenticated with check (artist_id = public.my_artist_id());
create policy "owner edits" on public.artist_members for update to authenticated using (artist_id = public.my_artist_id()) with check (artist_id = public.my_artist_id());
create policy "owner removes" on public.artist_members for delete to authenticated using (artist_id = public.my_artist_id());

-- Who's coming: the act and the Call's venue see it; the act changes it while the application is open.
create function public.can_change_lineup(p_application uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications ap
    join public.artist_profiles ar on ar.id = ap.artist_id
    join public.availabilities a on a.id = ap.availability_id
    where ap.id = p_application and ar.user_id = auth.uid()
      and ap.status in ('pending', 'retained', 'accepted') and a.date >= current_date and a.status <> 'cancelled'
  )
$$;

revoke execute on function public.can_change_lineup(uuid) from public, anon;
grant execute on function public.can_change_lineup(uuid) to authenticated;

create policy "act and venue see who's coming" on public.application_members for select to authenticated
  using (public.is_application_artist(application_id) or public.is_application_venue(application_id));
create policy "act sets who's coming" on public.application_members for insert to authenticated
  with check (artist_id = public.my_artist_id() and public.can_change_lineup(application_id));
create policy "act changes who's coming" on public.application_members for delete to authenticated
  using (artist_id = public.my_artist_id() and public.can_change_lineup(application_id));

grant select, insert, update, delete on public.artist_members to authenticated;
grant select, insert, delete on public.application_members to authenticated;
grant update (member_id) on public.artist_backline_requirements to authenticated;
create policy "owner moves a need to a member" on public.artist_backline_requirements
  for update to authenticated using (artist_id = public.my_artist_id()) with check (artist_id = public.my_artist_id());

-- What one Call needs: the act's own needs plus those of the members coming (everyone when none is
-- listed). Readable by whoever can read the application (the act, the venue).
create function public.application_needs(p_application uuid) returns table (equipment_tag_id smallint)
language sql stable security invoker set search_path = '' as $$
  select distinct r.equipment_tag_id
  from public.applications ap
  join public.artist_backline_requirements r on r.artist_id = ap.artist_id
  where ap.id = p_application
    and (
      r.member_id is null
      or not exists (select 1 from public.application_members m where m.application_id = ap.id)
      or r.member_id in (select m.member_id from public.application_members m where m.application_id = ap.id)
    )
$$;

revoke execute on function public.application_needs(uuid) from public, anon;
grant execute on function public.application_needs(uuid) to authenticated;
