-- Review round 2 (28 Nov 2026), lineup per member:
-- 1. Drum parts: drummers often bring some parts and not others, so the kit is split into the
--    parts acts and venues talk about. New: kick drum, toms, kick pedal. "Hardware (stands/pedals)"
--    becomes the stands only, "Snare only" becomes "Snare drum". Venues tick the same list.
-- 2. Needs per application: for one Call, the act can add or drop a need ("this time we bring our
--    own amp"), on top of what the members coming need. application_needs() applies the changes.

insert into public.equipment_tags (slug, label_en, label_fr, category) values
  ('kick-drum', 'Kick drum', 'Grosse caisse', 'backline_drums'),
  ('toms', 'Toms', 'Toms', 'backline_drums'),
  ('kick-pedal', 'Kick pedal', 'Pédale de grosse caisse', 'backline_drums')
on conflict (slug) do nothing;

update public.equipment_tags set label_en = 'Stands (cymbals, hi-hat, snare)', label_fr = 'Pieds (cymbales, charleston, caisse claire)' where slug = 'drum-hardware';
update public.equipment_tags set label_en = 'Snare drum', label_fr = 'Caisse claire' where slug = 'snare-only';

create table public.application_need_changes (
  application_id uuid not null,
  artist_id uuid not null,
  equipment_tag_id smallint not null references public.equipment_tags (id),
  change text not null check (change in ('add', 'remove')),
  primary key (application_id, equipment_tag_id),
  foreign key (application_id, artist_id) references public.applications (id, artist_id) on delete cascade
);

alter table public.application_need_changes enable row level security;

create policy "act and venue see the night's changes" on public.application_need_changes for select to authenticated
  using (public.is_application_artist(application_id) or public.is_application_venue(application_id));
create policy "act changes the night's needs" on public.application_need_changes for insert to authenticated
  with check (artist_id = public.my_artist_id() and public.can_change_lineup(application_id));
create policy "act updates a change" on public.application_need_changes for update to authenticated
  using (artist_id = public.my_artist_id() and public.can_change_lineup(application_id))
  with check (artist_id = public.my_artist_id() and public.can_change_lineup(application_id));
create policy "act undoes a change" on public.application_need_changes for delete to authenticated
  using (artist_id = public.my_artist_id() and public.can_change_lineup(application_id));

grant select, insert, delete on public.application_need_changes to authenticated;
grant update (change) on public.application_need_changes to authenticated;

-- What one Call needs: the act's own needs plus those of the members coming (everyone when none
-- is listed), then the act's changes for that Call (added, or dropped).
create or replace function public.application_needs(p_application uuid) returns table (equipment_tag_id smallint)
language sql stable security invoker set search_path = '' as $$
  with base as (
    select r.equipment_tag_id
    from public.applications ap
    join public.artist_backline_requirements r on r.artist_id = ap.artist_id
    where ap.id = p_application
      and (
        r.member_id is null
        or not exists (select 1 from public.application_members m where m.application_id = ap.id)
        or r.member_id in (select m.member_id from public.application_members m where m.application_id = ap.id)
      )
  )
  select equipment_tag_id from base
  where equipment_tag_id not in (select c.equipment_tag_id from public.application_need_changes c where c.application_id = p_application and c.change = 'remove')
  union
  select c.equipment_tag_id from public.application_need_changes c where c.application_id = p_application and c.change = 'add'
$$;
