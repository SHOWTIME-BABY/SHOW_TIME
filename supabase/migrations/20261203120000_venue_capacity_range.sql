-- Venue capacity as a range (decided 3 Dec 2026, design review 2026-12-03 rounds 4 and 5).
--
-- Venues pick their capacity from five ranges in onboarding (one tap, chips) instead of typing a
-- number: many only know it roughly, and artists filter and Showtime groups venues by range
-- anyway. The enum is ordered smallest first, so ranges compare (`capacity_range >= '100_to_200'`).
-- The exact `capacity` number stays, optional, for a venue that wants to give it later.

create type public.venue_capacity as enum ('under_50', '50_to_100', '100_to_200', '200_to_500', 'over_500');

alter table public.venue_profiles
  add column capacity_range public.venue_capacity;

comment on column public.venue_profiles.capacity_range is
  'How many people the room holds, as a range (optional). Shown on the profile and used to filter.';
