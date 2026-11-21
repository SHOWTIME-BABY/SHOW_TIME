-- Showtime core schema (Phase 0). Mirrors docs/data-model.md.
-- Access rules (RLS), the booking-loop functions and grants are in the next
-- migration (…_access_rules.sql). Nothing here is reachable from the browser
-- until that migration grants it.
--
-- Conventions
-- - Every table has RLS enabled in the next migration; this file only defines shapes.
-- - Status changes on applications go through functions (next migration), never
--   through direct UPDATEs from the app, so the rules live in one place.
-- - Tag lists (genres, equipment) are join tables, not arrays, so they keep
--   foreign keys to the curated taxonomies.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('venue', 'artist');

create type public.equipment_category as enum (
  'pa_front_of_house',
  'microphones',
  'di_cabling',
  'monitors',
  'backline_amps',
  'backline_drums',
  'backline_keys',
  'stands_hardware',
  'stage_lighting',
  'power_playback'
);

create type public.pay_type as enum ('fixed_rate', 'door_split', 'other');

create type public.availability_status as enum ('open', 'partially_filled', 'filled', 'cancelled');

-- `retained` is shown as "Shortlisted" in the app.
create type public.application_status as enum ('pending', 'retained', 'accepted', 'declined', 'withdrawn');

create type public.application_initiator as enum ('artist', 'venue');

create type public.performing_as as enum ('full_band', 'individual', 'partial');

create type public.message_sender as enum ('venue', 'artist');

create type public.recommendation_status as enum ('pending_review', 'approved', 'dismissed');

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------

create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Users and profiles
-- ---------------------------------------------------------------------------

-- One row per auth user. `role` is chosen once (at signup, or on first login
-- for providers that can't pass it), then never changes: see choose_role().
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role,
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'One per auth user. role is set once and never changes (MVP: venue or artist, not both).';

-- Create the profile when someone signs up. The sign-up form passes
-- { role: 'venue' | 'artist', locale } in the user metadata.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta_role text := new.raw_user_meta_data ->> 'role';
  meta_locale text := new.raw_user_meta_data ->> 'locale';
begin
  insert into public.profiles (id, role, locale)
  values (
    new.id,
    case when meta_role in ('venue', 'artist') then meta_role::public.user_role end,
    case when meta_locale in ('fr', 'en') then meta_locale else 'fr' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.venue_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 2000),
  address text check (char_length(address) <= 300),
  city text check (char_length(city) <= 120),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  capacity integer check (capacity > 0),
  -- Storage paths in the `venue-photos` bucket, in display order. The first one
  -- is the cover ("artists see this photo first").
  photos text[] not null default '{}',
  social_links jsonb not null default '[]' check (jsonb_typeof(social_links) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger venue_profiles_updated_at before update on public.venue_profiles
  for each row execute function public.set_updated_at();

create table public.artist_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  bio text check (char_length(bio) <= 2000),
  photos text[] not null default '{}',
  -- [{ "provider": "spotify" | "soundcloud" | "bandcamp", "url": "…" }]
  music_embeds jsonb not null default '[]' check (jsonb_typeof(music_embeds) = 'array'),
  -- [{ "instrument": "guitar", "count": 2 }]
  lineup jsonb not null default '[]' check (jsonb_typeof(lineup) = 'array'),
  -- Storage path in the `riders` bucket (PDF stage plot / input list).
  technical_rider_path text,
  -- Self-reported, e.g. "Supersonic". Real gigs come from bookings later.
  previous_gigs text[] not null default '{}',
  social_links jsonb not null default '[]' check (jsonb_typeof(social_links) = 'array'),
  home_city text check (char_length(home_city) <= 120),
  home_lat double precision check (home_lat between -90 and 90),
  home_lng double precision check (home_lng between -180 and 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger artist_profiles_updated_at before update on public.artist_profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Curated taxonomies
-- ---------------------------------------------------------------------------

create table public.genre_tags (
  id smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  label_en text not null,
  label_fr text not null
);

comment on table public.genre_tags is 'Seed list still open (docs/data-model.md). Left empty on purpose.';

create table public.equipment_tags (
  id smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  label_en text not null,
  category public.equipment_category not null
);

create table public.venue_equipment (
  venue_id uuid not null references public.venue_profiles (id) on delete cascade,
  equipment_tag_id smallint not null references public.equipment_tags (id),
  primary key (venue_id, equipment_tag_id)
);

create table public.artist_genres (
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  genre_tag_id smallint not null references public.genre_tags (id),
  primary key (artist_id, genre_tag_id)
);

-- What the artist needs on site ("needs a PA", "needs a bass amp").
create table public.artist_backline_requirements (
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  equipment_tag_id smallint not null references public.equipment_tags (id),
  primary key (artist_id, equipment_tag_id)
);

-- ---------------------------------------------------------------------------
-- Calls (Availability)
-- ---------------------------------------------------------------------------

create table public.availabilities (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venue_profiles (id) on delete cascade,
  title text check (char_length(title) <= 80), -- "Indie night"; screens fall back to the genres
  date date not null,
  load_in_time time,
  doors_time time not null, -- the time shown on cards and calendar chips
  set_length_minutes smallint check (set_length_minutes between 5 and 600),
  end_time time, -- curfew, when it matters
  pay_type public.pay_type not null,
  pay_amount numeric(10, 2) check (pay_amount >= 0), -- fixed rate per act, in euros
  door_split_artist_percent smallint check (door_split_artist_percent between 0 and 100), -- 70 for "70 / 30"
  perks text[] not null default '{}', -- drink tickets, catering
  desired_artist_count smallint not null default 1 check (desired_artist_count between 1 and 20),
  -- Kept in sync by the database (see sync_availability_status); the app only
  -- ever sets `cancelled`.
  status public.availability_status not null default 'open',
  description text check (char_length(description) <= 2000),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availabilities_pay_fields check (
    (pay_type = 'fixed_rate' and pay_amount is not null)
    or (pay_type = 'door_split' and door_split_artist_percent is not null)
    or pay_type = 'other'
  )
);

create index availabilities_venue_date_idx on public.availabilities (venue_id, date);
create index availabilities_feed_idx on public.availabilities (date) where status in ('open', 'partially_filled');

create trigger availabilities_updated_at before update on public.availabilities
  for each row execute function public.set_updated_at();

create table public.availability_genres (
  availability_id uuid not null references public.availabilities (id) on delete cascade,
  genre_tag_id smallint not null references public.genre_tags (id),
  primary key (availability_id, genre_tag_id)
);

-- ---------------------------------------------------------------------------
-- Applications
-- ---------------------------------------------------------------------------

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  availability_id uuid not null references public.availabilities (id) on delete cascade,
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  status public.application_status not null default 'pending',
  initiated_by public.application_initiator not null default 'artist',
  venue_confirmed boolean not null default false,
  artist_confirmed boolean not null default false,
  referred_by_artist_id uuid references public.artist_profiles (id) on delete set null,
  performing_as public.performing_as not null default 'full_band',
  lineup jsonb check (lineup is null or jsonb_typeof(lineup) = 'array'), -- null = profile's lineup
  -- The optional note sent with the application ("Message to the venue" in the
  -- Apply sheet). Not a Message: artists can't start a thread while pending.
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  decided_at timestamptz, -- when it reached accepted, declined or withdrawn
  unique (availability_id, artist_id),
  constraint applications_accepted_needs_both check (
    status <> 'accepted' or (venue_confirmed and artist_confirmed)
  )
);

create index applications_artist_idx on public.applications (artist_id, status);
create index applications_availability_idx on public.applications (availability_id, status);

create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Bookings (one shared object per Call) and the lineup
-- ---------------------------------------------------------------------------

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  availability_id uuid not null unique references public.availabilities (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.booking_artists (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  application_id uuid not null unique references public.applications (id) on delete cascade,
  set_time time,
  soundcheck_time time,
  set_order smallint check (set_order > 0),
  created_at timestamptz not null default now(),
  unique (booking_id, artist_id)
);

-- ---------------------------------------------------------------------------
-- Messages (private per artist, scoped to an application)
-- ---------------------------------------------------------------------------

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  sender public.message_sender not null,
  sender_user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  read_at timestamptz, -- when the other side opened it
  created_at timestamptz not null default now()
);

create index messages_thread_idx on public.messages (application_id, created_at);

-- ---------------------------------------------------------------------------
-- Follows and recommendations
-- ---------------------------------------------------------------------------

create table public.follows ( -- artist follows a venue
  artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  venue_id uuid not null references public.venue_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (artist_id, venue_id)
);

create table public.artist_follows ( -- artist follows another artist
  follower_artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  followee_artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_artist_id, followee_artist_id),
  check (follower_artist_id <> followee_artist_id)
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  availability_id uuid not null references public.availabilities (id) on delete cascade,
  recommended_artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  recommended_by_artist_id uuid not null references public.artist_profiles (id) on delete cascade,
  status public.recommendation_status not null default 'pending_review',
  application_id uuid references public.applications (id) on delete set null, -- set if approval created one
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (availability_id, recommended_artist_id),
  check (recommended_artist_id <> recommended_by_artist_id)
);

-- ---------------------------------------------------------------------------
-- Seed: equipment taxonomy (10 categories, 44 tags; docs/data-model.md)
-- ---------------------------------------------------------------------------

insert into public.equipment_tags (slug, label_en, category) values
  ('main-pa-speakers', 'Main PA speakers (tops)', 'pa_front_of_house'),
  ('subwoofers', 'Subwoofers', 'pa_front_of_house'),
  ('mixing-console', 'Mixing console', 'pa_front_of_house'),
  ('power-amplifiers', 'Power amplifiers', 'pa_front_of_house'),
  ('vocal-mic-dynamic', 'Vocal mic - dynamic', 'microphones'),
  ('vocal-mic-condenser', 'Vocal mic - condenser', 'microphones'),
  ('instrument-mic-dynamic', 'Instrument mic - dynamic', 'microphones'),
  ('drum-mic-kit', 'Drum mic kit', 'microphones'),
  ('wireless-mic-system', 'Wireless mic system', 'microphones'),
  ('di-box-passive', 'DI box - passive', 'di_cabling'),
  ('di-box-active', 'DI box - active', 'di_cabling'),
  ('xlr-cables', 'XLR cables', 'di_cabling'),
  ('instrument-cables', '1/4" instrument cables', 'di_cabling'),
  ('snake-multicore', 'Snake / multicore', 'di_cabling'),
  ('wedge-monitors', 'Wedge monitors', 'monitors'),
  ('iem-system', 'In-ear monitor (IEM) system', 'monitors'),
  ('side-drum-fill-monitor', 'Side / drum-fill monitor', 'monitors'),
  ('separate-monitor-mix', 'Separate monitor mix', 'monitors'),
  ('guitar-combo-amp', 'Guitar combo amp', 'backline_amps'),
  ('guitar-stack', 'Guitar half/full stack', 'backline_amps'),
  ('bass-combo-amp', 'Bass combo amp', 'backline_amps'),
  ('bass-head-cabinet', 'Bass head + cabinet', 'backline_amps'),
  ('keyboard-amp', 'Keyboard amp', 'backline_amps'),
  ('full-drum-kit', 'Full drum kit', 'backline_drums'),
  ('snare-only', 'Snare only', 'backline_drums'),
  ('cymbals', 'Cymbals', 'backline_drums'),
  ('drum-hardware', 'Hardware (stands/pedals)', 'backline_drums'),
  ('drum-throne', 'Drum throne', 'backline_drums'),
  ('keyboard-synth', 'Keyboard / synth', 'backline_keys'),
  ('digital-piano', 'Digital piano', 'backline_keys'),
  ('keyboard-stand', 'Keyboard stand', 'backline_keys'),
  ('keyboard-bench', 'Keyboard bench', 'backline_keys'),
  ('mic-stands', 'Mic stands (boom/straight)', 'stands_hardware'),
  ('guitar-stands', 'Guitar stands', 'stands_hardware'),
  ('music-stands', 'Music stands', 'stands_hardware'),
  ('amp-stands', 'Amp stands', 'stands_hardware'),
  ('stage-risers', 'Stage risers', 'stage_lighting'),
  ('wash-spot-lighting', 'Wash / spot lighting', 'stage_lighting'),
  ('moving-head-lighting', 'Moving-head lighting', 'stage_lighting'),
  ('lighting-control-dmx', 'Lighting control (DMX)', 'stage_lighting'),
  ('haze-fog-machine', 'Haze / fog machine', 'stage_lighting'),
  ('power-distribution', 'Power distribution', 'power_playback'),
  ('extension-cords', 'Extension cords / power strips', 'power_playback'),
  ('playback-input', 'Playback input (aux/CDJ/laptop)', 'power_playback');
