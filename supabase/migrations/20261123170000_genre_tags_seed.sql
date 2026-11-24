-- Genre list (decided 23 Nov 2026, for the artist onboarding grid "Pick 1 to
-- 5", the Post a Call "Looking for" chips and the feed filters). A starting
-- list: more can be added later without breaking anything.

insert into public.genre_tags (slug, label_en, label_fr) values
  ('rock', 'Rock', 'Rock'),
  ('indie', 'Indie', 'Indé'),
  ('pop', 'Pop', 'Pop'),
  ('punk', 'Punk', 'Punk'),
  ('garage', 'Garage', 'Garage'),
  ('post-punk', 'Post-punk', 'Post-punk'),
  ('metal', 'Metal', 'Métal'),
  ('folk', 'Folk', 'Folk'),
  ('acoustic', 'Acoustic', 'Acoustique'),
  ('singer-songwriter', 'Singer-songwriter', 'Chanson'),
  ('jazz', 'Jazz', 'Jazz'),
  ('blues', 'Blues', 'Blues'),
  ('soul-funk', 'Soul / Funk', 'Soul / Funk'),
  ('hip-hop', 'Hip-hop / Rap', 'Hip-hop / Rap'),
  ('electronic', 'Electronic', 'Électro'),
  ('experimental', 'Experimental', 'Expérimental'),
  ('world', 'World', 'Musiques du monde'),
  ('reggae', 'Reggae', 'Reggae'),
  ('country', 'Country', 'Country'),
  ('classical', 'Classical', 'Classique')
on conflict (slug) do nothing;

comment on table public.genre_tags is 'Genres artists pick and Calls look for. Seeded 23 Nov 2026 (20); add more as needed.';
