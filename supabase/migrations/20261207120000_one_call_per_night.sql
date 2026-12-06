-- One live Call per venue per night (sprint 3, posting Calls for real, 7 Dec 2026).
--
-- Post a Call already allows one Call per day (a day that has one is marked and can't be picked
-- again), and the venue Calendar shows one Call per day. This makes the database keep that rule
-- too, so a double click on Publish, two tabs, or a direct call to Supabase's API can't put two
-- Calls on the same night. A cancelled Call doesn't count: the venue can post a new one that day.

create unique index availabilities_one_per_night_idx
  on public.availabilities (venue_id, date)
  where status <> 'cancelled';

comment on index public.availabilities_one_per_night_idx is
  'One Call per venue per night; cancelled Calls are left out, so the night can be posted again.';
