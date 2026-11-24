-- French labels for equipment tags (24 Nov 2026), so the venue "Your stage" step and
-- the artist filters can show equipment in French, like genre_tags already do.
-- Matched by slug. Wording uses the terms French sound engineers use (façade, retours,
-- HF, praticables, lyres); to review with venues.

alter table public.equipment_tags add column label_fr text;

update public.equipment_tags as t
set label_fr = v.label_fr
from (values
  ('main-pa-speakers', 'Enceintes de façade (tops)'),
  ('subwoofers', 'Caissons de basses (subs)'),
  ('mixing-console', 'Console de mixage'),
  ('power-amplifiers', 'Amplis de puissance'),
  ('vocal-mic-dynamic', 'Micro chant - dynamique'),
  ('vocal-mic-condenser', 'Micro chant - statique'),
  ('instrument-mic-dynamic', 'Micro instrument - dynamique'),
  ('drum-mic-kit', 'Kit de micros batterie'),
  ('wireless-mic-system', 'Système de micros HF'),
  ('di-box-passive', 'Boîte de DI - passive'),
  ('di-box-active', 'Boîte de DI - active'),
  ('xlr-cables', 'Câbles XLR'),
  ('instrument-cables', 'Câbles jack instrument'),
  ('snake-multicore', 'Multipaire'),
  ('wedge-monitors', 'Retours de scène (wedges)'),
  ('iem-system', 'Ear monitors (IEM)'),
  ('side-drum-fill-monitor', 'Side / retour batteur'),
  ('separate-monitor-mix', 'Mix retours séparé'),
  ('guitar-combo-amp', 'Ampli guitare combo'),
  ('guitar-stack', 'Tête + baffle guitare (stack)'),
  ('bass-combo-amp', 'Ampli basse combo'),
  ('bass-head-cabinet', 'Tête + baffle basse'),
  ('keyboard-amp', 'Ampli clavier'),
  ('full-drum-kit', 'Batterie complète'),
  ('snare-only', 'Caisse claire seule'),
  ('cymbals', 'Cymbales'),
  ('drum-hardware', 'Hardware (pieds/pédales)'),
  ('drum-throne', 'Siège batteur'),
  ('keyboard-synth', 'Clavier / synthé'),
  ('digital-piano', 'Piano numérique'),
  ('keyboard-stand', 'Stand clavier'),
  ('keyboard-bench', 'Banquette clavier'),
  ('mic-stands', 'Pieds de micro (perche/droits)'),
  ('guitar-stands', 'Stands guitare'),
  ('music-stands', 'Pupitres'),
  ('amp-stands', 'Supports d''ampli'),
  ('stage-risers', 'Praticables'),
  ('wash-spot-lighting', 'Lumières wash / spot'),
  ('moving-head-lighting', 'Lyres (moving heads)'),
  ('lighting-control-dmx', 'Console lumière (DMX)'),
  ('haze-fog-machine', 'Machine à brume / fumée'),
  ('power-distribution', 'Distribution électrique'),
  ('extension-cords', 'Rallonges / multiprises'),
  ('playback-input', 'Entrée playback (aux/CDJ/ordi)')
) as v(slug, label_fr)
where t.slug = v.slug;

-- Every tag must have both labels from now on.
alter table public.equipment_tags alter column label_fr set not null;
