-- Exact gear models for venue equipment (decided 23 Nov 2026).
--
-- Ticking "Guitar combo amp" stays the quick, required-free part of the venue
-- profile. On top of a tick, a venue can say exactly what it is ("Fender Twin
-- Reverb '65 Reissue"), how many, add a photo and a note. Encouraged, never
-- mandatory: artists like knowing which amp they'll play and what controls it has.
--
-- No open gear database fits (Reverb's API is built for selling and its
-- catalog terms aren't published), so Showtime keeps its own list:
-- `gear_models`, seeded below with gear small venues commonly have, and grown
-- by venues: a model a venue types that isn't listed is saved as `suggested`
-- and reviewed later (then set to `listed` by the team, with the service role).

create type public.gear_model_status as enum ('listed', 'suggested');

create table public.gear_models (
  id bigint generated always as identity primary key,
  equipment_tag_id smallint not null references public.equipment_tags (id),
  brand text not null check (char_length(brand) between 1 and 60),
  model text not null check (char_length(model) between 1 and 120),
  -- The maker's product page, so artists can see the controls. Filled in by the team.
  product_url text check (product_url ~ '^https://'),
  status public.gear_model_status not null default 'suggested',
  suggested_by uuid references public.venue_profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index gear_models_unique_name
  on public.gear_models (equipment_tag_id, lower(brand), lower(model));
create index gear_models_search on public.gear_models (equipment_tag_id, status);

comment on table public.gear_models is
  'Showtime''s own list of gear models for autocomplete. Venues add suggestions; the team marks them listed.';

-- What a venue actually has, item by item. Each item hangs off a ticked tag:
-- unticking "Guitar combo amp" removes the details under it.
create table public.venue_gear (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null,
  equipment_tag_id smallint not null,
  gear_model_id bigint references public.gear_models (id) on delete set null,
  quantity smallint not null default 1 check (quantity between 1 and 50),
  -- "Gain knob is a bit scratchy", "Kick drum 22 inch, no front head".
  notes text check (char_length(notes) <= 300),
  -- Path in the `venue-photos` bucket, under the venue's folder.
  photo_path text,
  position smallint not null default 0,
  created_at timestamptz not null default now(),
  foreign key (venue_id, equipment_tag_id)
    references public.venue_equipment (venue_id, equipment_tag_id) on delete cascade
);

create index venue_gear_by_venue on public.venue_gear (venue_id, equipment_tag_id, position);

comment on table public.venue_gear is
  'Optional details under a ticked equipment tag: exact model, quantity, photo, note.';

-- ---------------------------------------------------------------------------
-- Access rules
-- ---------------------------------------------------------------------------

alter table public.gear_models enable row level security;
alter table public.venue_gear enable row level security;

-- The list is public reference data; a venue can suggest a missing model.
create policy "gear models are visible" on public.gear_models
  for select to authenticated using (true);
create policy "visitors see gear models" on public.gear_models
  for select to anon using (true);
create policy "venues suggest a model" on public.gear_models
  for insert to authenticated
  with check (status = 'suggested' and suggested_by = public.my_venue_id() and product_url is null);

-- A venue's gear is as visible as its profile; only the venue edits it.
create policy "visible" on public.venue_gear for select to authenticated using (true);
create policy "visitors see venue gear" on public.venue_gear for select to anon using (true);
create policy "owner adds" on public.venue_gear
  for insert to authenticated with check (venue_id = public.my_venue_id());
create policy "owner edits" on public.venue_gear
  for update to authenticated
  using (venue_id = public.my_venue_id()) with check (venue_id = public.my_venue_id());
create policy "owner removes" on public.venue_gear
  for delete to authenticated using (venue_id = public.my_venue_id());

grant select on public.gear_models, public.venue_gear to anon, authenticated;
grant insert (equipment_tag_id, brand, model, status, suggested_by) on public.gear_models to authenticated;
grant insert, update, delete on public.venue_gear to authenticated;
grant select, insert, update, delete on public.gear_models, public.venue_gear to service_role;

-- ---------------------------------------------------------------------------
-- Starting list: gear common in small and mid-size venues (bars, clubs,
-- café-concerts). Brand + model only; product pages get added by the team.
-- ---------------------------------------------------------------------------

insert into public.gear_models (equipment_tag_id, brand, model, status)
select t.id, v.brand, v.model, 'listed'
from (values
  -- PA tops
  ('main-pa-speakers', 'QSC', 'K12.2'),
  ('main-pa-speakers', 'QSC', 'K10.2'),
  ('main-pa-speakers', 'QSC', 'CP12'),
  ('main-pa-speakers', 'RCF', 'ART 912-A'),
  ('main-pa-speakers', 'RCF', 'ART 932-A'),
  ('main-pa-speakers', 'RCF', 'HD 12-A'),
  ('main-pa-speakers', 'Yamaha', 'DXR12mkII'),
  ('main-pa-speakers', 'Yamaha', 'DZR12'),
  ('main-pa-speakers', 'Electro-Voice', 'ZLX-12P'),
  ('main-pa-speakers', 'Electro-Voice', 'ELX200-12P'),
  ('main-pa-speakers', 'JBL', 'EON712'),
  ('main-pa-speakers', 'JBL', 'PRX912'),
  ('main-pa-speakers', 'd&b audiotechnik', 'E12'),
  ('main-pa-speakers', 'd&b audiotechnik', 'Y10P'),
  ('main-pa-speakers', 'L-Acoustics', 'X12'),
  ('main-pa-speakers', 'L-Acoustics', '5XT'),
  ('main-pa-speakers', 'Nexo', 'PS15-R2'),
  ('main-pa-speakers', 'Nexo', 'P12'),
  ('main-pa-speakers', 'Martin Audio', 'CDD12'),
  ('main-pa-speakers', 'Mackie', 'Thump212'),
  ('main-pa-speakers', 'HK Audio', 'Linear 5 MKII 112 XA'),
  ('main-pa-speakers', 'Bose', 'L1 Pro32'),
  -- Subwoofers
  ('subwoofers', 'QSC', 'KS118'),
  ('subwoofers', 'QSC', 'KS112'),
  ('subwoofers', 'RCF', 'SUB 8004-AS'),
  ('subwoofers', 'RCF', 'SUB 905-AS II'),
  ('subwoofers', 'Yamaha', 'DXS18XLF'),
  ('subwoofers', 'Electro-Voice', 'ELX200-18SP'),
  ('subwoofers', 'JBL', 'PRX918XLF'),
  ('subwoofers', 'd&b audiotechnik', 'E15X-SUB'),
  ('subwoofers', 'L-Acoustics', 'SB18'),
  ('subwoofers', 'Nexo', 'LS18'),
  ('subwoofers', 'Mackie', 'Thump118S'),
  -- Mixing consoles
  ('mixing-console', 'Behringer', 'X32'),
  ('mixing-console', 'Behringer', 'X32 Compact'),
  ('mixing-console', 'Behringer', 'X32 Rack'),
  ('mixing-console', 'Behringer', 'Wing'),
  ('mixing-console', 'Midas', 'M32'),
  ('mixing-console', 'Midas', 'M32R'),
  ('mixing-console', 'Allen & Heath', 'SQ-5'),
  ('mixing-console', 'Allen & Heath', 'SQ-6'),
  ('mixing-console', 'Allen & Heath', 'Qu-16'),
  ('mixing-console', 'Allen & Heath', 'Qu-24'),
  ('mixing-console', 'Allen & Heath', 'dLive C1500'),
  ('mixing-console', 'Allen & Heath', 'ZED-22FX'),
  ('mixing-console', 'Yamaha', 'TF1'),
  ('mixing-console', 'Yamaha', 'TF5'),
  ('mixing-console', 'Yamaha', 'CL5'),
  ('mixing-console', 'Yamaha', 'QL1'),
  ('mixing-console', 'Yamaha', 'MG16XU'),
  ('mixing-console', 'Soundcraft', 'Si Impact'),
  ('mixing-console', 'Soundcraft', 'Ui24R'),
  ('mixing-console', 'Soundcraft', 'Signature 22 MTK'),
  ('mixing-console', 'PreSonus', 'StudioLive 32SX'),
  ('mixing-console', 'DiGiCo', 'S21'),
  -- Power amplifiers
  ('power-amplifiers', 'Crown', 'XLS 2002'),
  ('power-amplifiers', 'Crown', 'XTi 4002'),
  ('power-amplifiers', 'QSC', 'GX5'),
  ('power-amplifiers', 'QSC', 'PLD4.5'),
  ('power-amplifiers', 'Lab.gruppen', 'FP 10000Q'),
  ('power-amplifiers', 'Powersoft', 'Quattrocanali 4804'),
  -- Vocal mics (dynamic)
  ('vocal-mic-dynamic', 'Shure', 'SM58'),
  ('vocal-mic-dynamic', 'Shure', 'Beta 58A'),
  ('vocal-mic-dynamic', 'Shure', 'SM7B'),
  ('vocal-mic-dynamic', 'Sennheiser', 'e835'),
  ('vocal-mic-dynamic', 'Sennheiser', 'e945'),
  ('vocal-mic-dynamic', 'Sennheiser', 'e935'),
  ('vocal-mic-dynamic', 'Audix', 'OM5'),
  ('vocal-mic-dynamic', 'Electro-Voice', 'ND76'),
  ('vocal-mic-dynamic', 'Electro-Voice', 'RE20'),
  ('vocal-mic-dynamic', 'Beyerdynamic', 'TG V70d'),
  ('vocal-mic-dynamic', 'Telefunken', 'M80'),
  -- Vocal mics (condenser)
  ('vocal-mic-condenser', 'Neumann', 'KMS 105'),
  ('vocal-mic-condenser', 'Shure', 'Beta 87A'),
  ('vocal-mic-condenser', 'Shure', 'KSM9'),
  ('vocal-mic-condenser', 'Sennheiser', 'e965'),
  ('vocal-mic-condenser', 'AKG', 'C5'),
  ('vocal-mic-condenser', 'Audio-Technica', 'AE5400'),
  ('vocal-mic-condenser', 'Rode', 'NT1'),
  -- Instrument mics
  ('instrument-mic-dynamic', 'Shure', 'SM57'),
  ('instrument-mic-dynamic', 'Shure', 'Beta 57A'),
  ('instrument-mic-dynamic', 'Sennheiser', 'e906'),
  ('instrument-mic-dynamic', 'Sennheiser', 'e609'),
  ('instrument-mic-dynamic', 'Sennheiser', 'MD 421-II'),
  ('instrument-mic-dynamic', 'Sennheiser', 'e604'),
  ('instrument-mic-dynamic', 'Audix', 'i5'),
  ('instrument-mic-dynamic', 'Audix', 'D6'),
  ('instrument-mic-dynamic', 'Shure', 'Beta 52A'),
  ('instrument-mic-dynamic', 'Shure', 'Beta 91A'),
  ('instrument-mic-dynamic', 'AKG', 'D112 MKII'),
  ('instrument-mic-dynamic', 'Electro-Voice', 'RE320'),
  ('instrument-mic-dynamic', 'Beyerdynamic', 'M 201 TG'),
  -- Drum mic kits
  ('drum-mic-kit', 'Shure', 'PGADRUMKIT7'),
  ('drum-mic-kit', 'Audix', 'DP7'),
  ('drum-mic-kit', 'Audix', 'DP5-A'),
  ('drum-mic-kit', 'Sennheiser', 'e600 Drum Kit'),
  ('drum-mic-kit', 'AKG', 'Drum Set Concert 1'),
  ('drum-mic-kit', 'Beyerdynamic', 'TG Drum Set Pro M'),
  -- Wireless
  ('wireless-mic-system', 'Shure', 'SLXD24/SM58'),
  ('wireless-mic-system', 'Shure', 'BLX24/SM58'),
  ('wireless-mic-system', 'Shure', 'QLXD24/B58'),
  ('wireless-mic-system', 'Sennheiser', 'EW 100 G4-835-S'),
  ('wireless-mic-system', 'Sennheiser', 'EW-D 835-S'),
  ('wireless-mic-system', 'Sennheiser', 'XSW 1-835'),
  ('wireless-mic-system', 'Audio-Technica', 'System 10'),
  -- DI boxes
  ('di-box-passive', 'Radial', 'ProDI'),
  ('di-box-passive', 'Radial', 'JDI'),
  ('di-box-passive', 'Radial', 'ProD2'),
  ('di-box-passive', 'Klark Teknik', 'DN100'),
  ('di-box-passive', 'Palmer', 'PAN 01'),
  ('di-box-passive', 'Behringer', 'Ultra-DI DI400P'),
  ('di-box-active', 'Radial', 'J48'),
  ('di-box-active', 'Radial', 'J48 Stereo'),
  ('di-box-active', 'BSS', 'AR-133'),
  ('di-box-active', 'Countryman', 'Type 85'),
  ('di-box-active', 'Klark Teknik', 'DN200'),
  ('di-box-active', 'Behringer', 'Ultra-DI DI100'),
  ('di-box-active', 'Palmer', 'PAN 04'),
  -- Monitors
  ('wedge-monitors', 'd&b audiotechnik', 'M4'),
  ('wedge-monitors', 'd&b audiotechnik', 'MAX2'),
  ('wedge-monitors', 'L-Acoustics', 'X15 HiQ'),
  ('wedge-monitors', 'Nexo', 'PS15-R2'),
  ('wedge-monitors', 'RCF', 'NX 12-SMA'),
  ('wedge-monitors', 'QSC', 'K12.2'),
  ('wedge-monitors', 'Yamaha', 'DXR12mkII'),
  ('wedge-monitors', 'Electro-Voice', 'PXM-12MP'),
  ('wedge-monitors', 'Martin Audio', 'LE100'),
  ('iem-system', 'Shure', 'PSM 300'),
  ('iem-system', 'Shure', 'PSM 900'),
  ('iem-system', 'Sennheiser', 'ew IEM G4'),
  ('iem-system', 'Behringer', 'P16-M'),
  -- Guitar combos
  ('guitar-combo-amp', 'Fender', 'Twin Reverb (''65 Reissue)'),
  ('guitar-combo-amp', 'Fender', 'Deluxe Reverb (''65 Reissue)'),
  ('guitar-combo-amp', 'Fender', 'Hot Rod Deluxe IV'),
  ('guitar-combo-amp', 'Fender', 'Hot Rod DeVille 212 IV'),
  ('guitar-combo-amp', 'Fender', 'Blues Junior IV'),
  ('guitar-combo-amp', 'Fender', 'Bassbreaker 15'),
  ('guitar-combo-amp', 'Vox', 'AC30C2'),
  ('guitar-combo-amp', 'Vox', 'AC15C1'),
  ('guitar-combo-amp', 'Roland', 'JC-120 Jazz Chorus'),
  ('guitar-combo-amp', 'Roland', 'Blues Cube Hot'),
  ('guitar-combo-amp', 'Orange', 'Rockerverb 50 MKIII Combo'),
  ('guitar-combo-amp', 'Orange', 'Crush 35RT'),
  ('guitar-combo-amp', 'Marshall', 'DSL40CR'),
  ('guitar-combo-amp', 'Marshall', 'DSL20CR'),
  ('guitar-combo-amp', 'Marshall', 'Origin 50C'),
  ('guitar-combo-amp', 'Peavey', 'Classic 30'),
  ('guitar-combo-amp', 'Peavey', 'Delta Blues 115'),
  ('guitar-combo-amp', 'Mesa/Boogie', 'Mark V:25 Combo'),
  ('guitar-combo-amp', 'Boss', 'Katana-100 MkII'),
  ('guitar-combo-amp', 'Laney', 'Lionheart L20T-112'),
  ('guitar-combo-amp', 'Hiwatt', 'Maxwatt G100R'),
  -- Guitar heads / stacks
  ('guitar-stack', 'Marshall', 'JCM800 2203 + 1960A'),
  ('guitar-stack', 'Marshall', 'JCM900 4100'),
  ('guitar-stack', 'Marshall', 'JVM410H'),
  ('guitar-stack', 'Marshall', '1960A cabinet'),
  ('guitar-stack', 'Marshall', '1960B cabinet'),
  ('guitar-stack', 'Orange', 'Rockerverb 100 MKIII'),
  ('guitar-stack', 'Orange', 'OR50'),
  ('guitar-stack', 'Orange', 'PPC412 cabinet'),
  ('guitar-stack', 'Mesa/Boogie', 'Dual Rectifier'),
  ('guitar-stack', 'Mesa/Boogie', 'Rectifier 4x12 cabinet'),
  ('guitar-stack', 'Fender', 'Bassman ''59 head'),
  ('guitar-stack', 'Hiwatt', 'DR103'),
  ('guitar-stack', 'Peavey', '6505+'),
  ('guitar-stack', 'Laney', 'GH50L'),
  ('guitar-stack', 'Engl', 'Powerball II'),
  -- Bass combos
  ('bass-combo-amp', 'Ampeg', 'BA-115'),
  ('bass-combo-amp', 'Ampeg', 'BA-210'),
  ('bass-combo-amp', 'Ampeg', 'Rocket Bass RB-115'),
  ('bass-combo-amp', 'Fender', 'Rumble 500'),
  ('bass-combo-amp', 'Fender', 'Rumble 100'),
  ('bass-combo-amp', 'Markbass', 'Little Mark 250 Combo'),
  ('bass-combo-amp', 'Markbass', 'CMD 121P'),
  ('bass-combo-amp', 'Gallien-Krueger', 'MB 210-II'),
  ('bass-combo-amp', 'Hartke', 'HD150'),
  ('bass-combo-amp', 'Orange', 'Crush Bass 100'),
  ('bass-combo-amp', 'Trace Elliot', 'Elf 1x10 Combo'),
  -- Bass heads + cabs
  ('bass-head-cabinet', 'Ampeg', 'SVT-CL'),
  ('bass-head-cabinet', 'Ampeg', 'SVT-7 Pro'),
  ('bass-head-cabinet', 'Ampeg', 'SVT-810E cabinet'),
  ('bass-head-cabinet', 'Ampeg', 'SVT-410HLF cabinet'),
  ('bass-head-cabinet', 'Markbass', 'Little Mark III'),
  ('bass-head-cabinet', 'Markbass', 'Standard 104HF cabinet'),
  ('bass-head-cabinet', 'Gallien-Krueger', '800RB'),
  ('bass-head-cabinet', 'Gallien-Krueger', 'Legacy 800'),
  ('bass-head-cabinet', 'Hartke', 'LH500'),
  ('bass-head-cabinet', 'Hartke', '410XL cabinet'),
  ('bass-head-cabinet', 'Orange', 'AD200B MKIII'),
  ('bass-head-cabinet', 'Orange', 'OBC410 cabinet'),
  ('bass-head-cabinet', 'Darkglass', 'Microtubes 900 v2'),
  ('bass-head-cabinet', 'Aguilar', 'Tone Hammer 500'),
  ('bass-head-cabinet', 'Eden', 'WT800'),
  -- Keyboard amps
  ('keyboard-amp', 'Roland', 'KC-400'),
  ('keyboard-amp', 'Roland', 'KC-600'),
  ('keyboard-amp', 'Behringer', 'Ultratone KXD15'),
  ('keyboard-amp', 'Laney', 'AH300'),
  -- Drum kits
  ('full-drum-kit', 'Pearl', 'Export EXX'),
  ('full-drum-kit', 'Pearl', 'Decade Maple'),
  ('full-drum-kit', 'Pearl', 'Masters Maple Complete'),
  ('full-drum-kit', 'Pearl', 'Session Studio Select'),
  ('full-drum-kit', 'Tama', 'Imperialstar'),
  ('full-drum-kit', 'Tama', 'Superstar Classic'),
  ('full-drum-kit', 'Tama', 'Starclassic Walnut/Birch'),
  ('full-drum-kit', 'Yamaha', 'Stage Custom Birch'),
  ('full-drum-kit', 'Yamaha', 'Rydeen'),
  ('full-drum-kit', 'Yamaha', 'Recording Custom'),
  ('full-drum-kit', 'Yamaha', 'Tour Custom'),
  ('full-drum-kit', 'Ludwig', 'Classic Maple'),
  ('full-drum-kit', 'Ludwig', 'Breakbeats'),
  ('full-drum-kit', 'Ludwig', 'Element Evolution'),
  ('full-drum-kit', 'Gretsch', 'Catalina Maple'),
  ('full-drum-kit', 'Gretsch', 'Renown'),
  ('full-drum-kit', 'Gretsch', 'Brooklyn'),
  ('full-drum-kit', 'DW', 'Design Series'),
  ('full-drum-kit', 'DW', 'Collector''s Series'),
  ('full-drum-kit', 'Sonor', 'AQ2'),
  ('full-drum-kit', 'Sonor', 'SQ1'),
  ('full-drum-kit', 'Mapex', 'Mars'),
  ('full-drum-kit', 'Mapex', 'Armory'),
  ('full-drum-kit', 'Roland', 'TD-17KVX (electronic)'),
  ('full-drum-kit', 'Roland', 'TD-27KV (electronic)'),
  -- Snares
  ('snare-only', 'Ludwig', 'Supraphonic LM402'),
  ('snare-only', 'Ludwig', 'Acrolite'),
  ('snare-only', 'Ludwig', 'Black Beauty'),
  ('snare-only', 'Pearl', 'Sensitone'),
  ('snare-only', 'Tama', 'SLP G-Maple'),
  ('snare-only', 'Yamaha', 'Recording Custom Brass'),
  ('snare-only', 'Gretsch', 'Full Range Chrome over Brass'),
  -- Cymbals (series)
  ('cymbals', 'Zildjian', 'A Custom'),
  ('cymbals', 'Zildjian', 'A Zildjian'),
  ('cymbals', 'Zildjian', 'K Zildjian'),
  ('cymbals', 'Zildjian', 'S Family'),
  ('cymbals', 'Sabian', 'AAX'),
  ('cymbals', 'Sabian', 'HHX'),
  ('cymbals', 'Sabian', 'B8X'),
  ('cymbals', 'Meinl', 'Byzance'),
  ('cymbals', 'Meinl', 'Classics Custom'),
  ('cymbals', 'Meinl', 'HCS'),
  ('cymbals', 'Paiste', '2002'),
  ('cymbals', 'Paiste', 'PST 7'),
  ('cymbals', 'Istanbul Agop', 'Traditional'),
  -- Drum hardware
  ('drum-hardware', 'DW', '5000 kick pedal'),
  ('drum-hardware', 'DW', '9000 kick pedal'),
  ('drum-hardware', 'Tama', 'Iron Cobra 600 kick pedal'),
  ('drum-hardware', 'Tama', 'Speed Cobra 310 kick pedal'),
  ('drum-hardware', 'Pearl', 'Eliminator Redline kick pedal'),
  ('drum-hardware', 'Yamaha', 'HW780 hardware pack'),
  ('drum-throne', 'Roc-N-Soc', 'Nitro'),
  ('drum-throne', 'Tama', '1st Chair Ergo-Rider'),
  ('drum-throne', 'Pearl', 'D-1000'),
  -- Keys
  ('keyboard-synth', 'Nord', 'Stage 4'),
  ('keyboard-synth', 'Nord', 'Electro 6D'),
  ('keyboard-synth', 'Nord', 'Lead A1'),
  ('keyboard-synth', 'Korg', 'Kronos 2'),
  ('keyboard-synth', 'Korg', 'Minilogue XD'),
  ('keyboard-synth', 'Roland', 'Juno-DS88'),
  ('keyboard-synth', 'Roland', 'Fantom-08'),
  ('keyboard-synth', 'Yamaha', 'MODX8+'),
  ('keyboard-synth', 'Yamaha', 'Montage M8x'),
  ('keyboard-synth', 'Moog', 'Subsequent 37'),
  ('digital-piano', 'Yamaha', 'P-125'),
  ('digital-piano', 'Yamaha', 'CP88'),
  ('digital-piano', 'Roland', 'RD-88'),
  ('digital-piano', 'Roland', 'FP-30X'),
  ('digital-piano', 'Kawai', 'ES920'),
  ('digital-piano', 'Nord', 'Piano 5'),
  ('digital-piano', 'Korg', 'SV-2 73'),
  -- Lighting control
  ('lighting-control-dmx', 'Chamsys', 'MagicQ MQ50'),
  ('lighting-control-dmx', 'Chamsys', 'QuickQ 10'),
  ('lighting-control-dmx', 'Avolites', 'Titan Mobile'),
  ('lighting-control-dmx', 'Martin', 'M-Touch'),
  ('lighting-control-dmx', 'Showtec', 'Showmaster 24 MKII'),
  ('lighting-control-dmx', 'Enttec', 'DMX USB Pro'),
  ('haze-fog-machine', 'Look Solutions', 'Unique 2.1'),
  ('haze-fog-machine', 'Antari', 'HZ-500'),
  ('haze-fog-machine', 'MDG', 'ATMe'),
  ('haze-fog-machine', 'Chauvet DJ', 'Hurricane Haze 2D'),
  -- Playback
  ('playback-input', 'Pioneer DJ', 'CDJ-3000'),
  ('playback-input', 'Pioneer DJ', 'CDJ-2000NXS2'),
  ('playback-input', 'Pioneer DJ', 'DJM-900NXS2'),
  ('playback-input', 'Pioneer DJ', 'DJM-A9')
) as v(slug, brand, model)
join public.equipment_tags t on t.slug = v.slug;
