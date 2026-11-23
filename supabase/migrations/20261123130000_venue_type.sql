-- Venue type (decided 23 Nov 2026, venue profile design).
-- Shown under the venue name ("Bar · Paris 12e · 250 capacity") and usable
-- later as a filter for artists. Optional: a venue can leave it empty.

create type public.venue_type as enum (
  'bar',            -- Bar
  'cafe_concert',   -- Café-concert
  'club',           -- Club
  'concert_hall',   -- Salle de concert / concert hall
  'arts_venue',     -- Tiers-lieu, arts centre, MJC
  'restaurant',     -- Restaurant with live music
  'other'
);

alter table public.venue_profiles
  add column venue_type public.venue_type;

comment on column public.venue_profiles.venue_type is
  'What kind of place it is (optional). Shown on the profile and Call pages.';
