-- Waitlist for showtime.baby (pre-launch).
-- Only the website's server writes here, with the secret key. RLS is on with no
-- policies and no grants to anon/authenticated, so the table is unreachable from
-- the browser even though the project's Data API is enabled.

create table public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 320),
  role text not null check (role in ('artist', 'venue')),
  detail text check (char_length(detail) <= 120), -- what they play, or the venue's name
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  source text check (char_length(source) <= 60), -- ?ref= from the link they came from
  token_hash text not null, -- sha256 of the token in their confirm / unsubscribe links
  consented_at timestamptz not null default now(),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.waitlist_signups is
  'Pre-launch waitlist. Written only by the website server (secret key). Deleted on unsubscribe.';

create unique index waitlist_signups_email_key on public.waitlist_signups (lower(email));
create unique index waitlist_signups_token_hash_key on public.waitlist_signups (token_hash);

alter table public.waitlist_signups enable row level security;
revoke all on public.waitlist_signups from anon, authenticated;
-- The project does not grant new tables to API roles automatically, so the
-- server role (secret key) gets exactly what the website needs.
grant select, insert, update, delete on public.waitlist_signups to service_role;
