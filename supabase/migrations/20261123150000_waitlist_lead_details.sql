-- Waitlist: optional details to know who signs up (decided 23 Nov 2026), so
-- leads in other cities and countries aren't lost for later launches.
-- Artists: band or solo, and the city/country where they play most (or want to).
-- Venues: their role, the kind of venue, and city/country. The venue's name
-- stays in `detail`. Every field is optional.
--
-- Apply by hand in the Supabase SQL editor (like the first migration), before
-- deploying the website version that sends these fields.

alter table public.waitlist_signups
  add column act_type text check (act_type in ('band', 'solo')),
  add column city text check (char_length(city) <= 80),
  add column country text check (country ~ '^[A-Z]{2}$'), -- ISO code, 'XX' = other
  add column venue_role text check (venue_role in ('booker', 'owner', 'technical', 'other')),
  add column venue_kind text check (venue_kind in ('bar', 'small', 'medium'));

comment on column public.waitlist_signups.venue_kind is
  'bar | small (under 300 capacity) | medium (300 to 1,000)';
