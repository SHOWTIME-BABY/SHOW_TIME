-- Follow-ups from the venue interviews (docs/research/insights.md, decided 2 Dec 2026).
--
-- 1. Audience. Venues judge an act on the audience it brings (La Dame de Canton: at least ~70
--    people). An act states the audience it usually brings, as a range; a venue can ask for a
--    minimum on a Call. The minimum warns, it doesn't refuse: an act below it can still apply,
--    and the venue sees it in Review applicants. The enum is ordered smallest first, so
--    `artist.usual_audience >= call.min_audience` says whether the act meets it.
--
-- 2. Pay hidden from logged-out visitors. Visitors still browse open Calls (21 Nov), but the pay
--    (type, amount, door split, timing, perks) is for logged-in artists only. Column grants do
--    this: `anon` keeps reading the other columns. A column added to `availabilities` later is
--    NOT visible to visitors until it's granted here or in a later migration.

create type public.audience_size as enum ('up_to_30', '30_to_70', '70_to_150', 'over_150');

alter table public.artist_profiles
  add column usual_audience public.audience_size;

comment on column public.artist_profiles.usual_audience is
  'The audience the act usually brings to a show in its home city, self-reported (optional).';

alter table public.availabilities
  add column min_audience public.audience_size check (min_audience <> 'up_to_30');

comment on column public.availabilities.min_audience is
  'Optional: the smallest usual audience the venue wants ("70+" = 70_to_150). Warns, never refuses.';

revoke select on public.availabilities from anon;
grant select (
  id, venue_id, title, date, load_in_time, doors_time, set_length_minutes, end_time,
  desired_artist_count, status, description, applications_close_at, min_audience,
  cancelled_at, created_at, updated_at
) on public.availabilities to anon;
