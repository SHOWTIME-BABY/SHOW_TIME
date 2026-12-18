-- Profile writes limited to the columns the app writes (review of PR #56, 18 Dec 2026).
--
-- venue_profiles and artist_profiles were granted whole-row insert and update. RLS kept each owner
-- to their own row, but through the Data API an owner could set any column to anything the table
-- accepted, around the checks in the Server Actions: unbounded photo and link arrays, photo paths
-- in another profile's folder, created_at and updated_at by hand.
--
-- 1. Column grants: insert and update only the columns the Server Actions (and the browser's rider
--    upload in sign-up) write. A column added to these tables later is NOT writable until it's
--    granted here or in a later migration, the same rule as the select grants of 20261212120000.
-- 2. Size limits on the arrays, matching the Server Actions (photos 20, links 12, with headroom).
-- 3. Photo and rider paths must sit in the profile's own storage folder.
--
-- The checks are NOT VALID: they hold for every new write without failing on rows saved before.

-- 1. Column grants ---------------------------------------------------------------------------------

revoke insert, update on public.venue_profiles, public.artist_profiles from authenticated;

-- Sign-up writes these when it creates the profile (saveVenueBasics).
grant insert (user_id, name, venue_type, description, address, city, lat, lng, capacity, capacity_range)
  on public.venue_profiles to authenticated;
-- The profile editor, onboarding photos, the night's load-in note and usual times.
grant update (
  name, venue_type, description, address, city, lat, lng, capacity, capacity_range,
  load_in_notes, social_links, usual_times, photos
) on public.venue_profiles to authenticated;

-- Sign-up writes these when it creates the profile (saveArtistOnboarding).
grant insert (user_id, name, home_city, home_lat, home_lng, music_embeds, video_links, lineup)
  on public.artist_profiles to authenticated;
-- The profile editor, photos, lineup and the rider (also set from the browser after its upload).
grant update (
  name, bio, home_city, home_lat, home_lng, usual_audience, music_embeds, video_links, social_links,
  lineup, photos, technical_rider_path
) on public.artist_profiles to authenticated;

-- 2 and 3. Sizes and paths -----------------------------------------------------------------------

-- True when every path is a plainly named file in the given profile's folder ("<id>/<file>").
create function public.paths_in_folder(p_paths text[], p_folder uuid) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(bool_and(
    p like p_folder::text || '/%' and position('..' in p) = 0 and char_length(p) <= 300
  ), true)
  from unnest(p_paths) as p
$$;

alter table public.venue_profiles
  add constraint venue_photos_limit check (cardinality(photos) <= 20) not valid,
  add constraint venue_photos_own_folder check (public.paths_in_folder(photos, id)) not valid,
  add constraint venue_social_links_limit check (jsonb_array_length(social_links) <= 20) not valid;

alter table public.artist_profiles
  add constraint artist_photos_limit check (cardinality(photos) <= 20) not valid,
  add constraint artist_photos_own_folder check (public.paths_in_folder(photos, id)) not valid,
  add constraint artist_rider_own_folder check (technical_rider_path is null or technical_rider_path = id::text || '/rider.pdf') not valid,
  add constraint artist_music_limit check (jsonb_array_length(music_embeds) <= 20) not valid,
  add constraint artist_videos_limit check (jsonb_array_length(video_links) <= 20) not valid,
  add constraint artist_social_links_limit check (jsonb_array_length(social_links) <= 20) not valid,
  add constraint artist_lineup_limit check (jsonb_array_length(lineup) <= 120) not valid;
