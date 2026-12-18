// Runs the Showtime migrations in PGlite (Postgres in WASM) with small stubs
// for the Supabase pieces (roles, auth.users, auth.uid()), then checks the
// access rules and the booking loop as real users would hit them.
// Usage: npm run test:db   (runs every file in supabase/migrations, in order)
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../migrations/', import.meta.url).pathname;
const migrations = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => join(dir, f));
const { PGlite } = await import('@electric-sql/pglite');
const db = new PGlite();

let passed = 0;
const failures = [];
const ok = (name) => { passed++; console.log(`  ok  ${name}`); };
const fail = (name, why) => { failures.push(name); console.log(`  FAIL ${name}\n       ${why}`); };

async function q(sql, params) { return (await db.query(sql, params)).rows; }

async function as(userId, fn) {
  if (userId === 'anon') {
    await db.exec(`set role anon; select set_config('request.jwt.claim.sub', '', false);`);
  } else {
    await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${userId}', false);`);
  }
  try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
}

async function expectRows(name, userId, sql, params, check) {
  try {
    const rows = await as(userId, () => q(sql, params));
    const res = check(rows);
    if (res === true) ok(name);
    else fail(name, `unexpected result: ${JSON.stringify(rows)}`);
    return rows;
  } catch (e) { fail(name, `error: ${e.message}`); }
}

async function expectError(name, userId, sql, params, needle) {
  try {
    await as(userId, () => q(sql, params));
    fail(name, `expected an error containing "${needle}", got none`);
  } catch (e) {
    if (e.message.includes(needle)) ok(name);
    else fail(name, `expected "${needle}", got: ${e.message}`);
  }
}

// --- Supabase stubs --------------------------------------------------------
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  grant usage on schema public to anon, authenticated, service_role;
  create schema auth;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb not null default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;

  -- The parts of Supabase Storage the migrations touch.
  create schema storage;
  create table storage.buckets (
    id text primary key, name text not null, public boolean default false,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
    name text not null, owner uuid default auth.uid(), created_at timestamptz default now(),
    unique (bucket_id, name)
  );
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant select, insert, update, delete on storage.objects to anon, authenticated;
  grant select on storage.buckets to anon, authenticated;
`);

// An act that saved venue names before past gigs had their own table (previous_gigs), to check
// the names are carried over by 20261206120000_past_gigs.sql.
const OLDACT = '00000000-0000-4000-8000-000000000099';
for (const file of migrations) {
  if (file.endsWith('20261206120000_past_gigs.sql')) {
    await db.exec(`
      insert into auth.users (id, raw_user_meta_data) values ('${OLDACT}', '{"role":"artist"}');
      insert into public.artist_profiles (user_id, name, previous_gigs) values ('${OLDACT}', 'Old Act', array['La Dame de Canton', ' la dame de canton ', 'Supersonic', '']);
    `);
  }
  try { await db.exec(readFileSync(file, 'utf8')); console.log(`migrated ${file.split('/').pop()}`); }
  catch (e) { console.log(`MIGRATION FAILED ${file}: ${e.message}`); process.exit(1); }
}

// --- People -----------------------------------------------------------------
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const VENUE = id(1), A = id(2), B = id(3), C = id(4), D = id(5), NOROLE = id(6), VENUE2 = id(7);
await db.exec(`
  insert into auth.users (id, raw_user_meta_data) values
    ('${VENUE}', '{"role":"venue","locale":"fr"}'),
    ('${A}', '{"role":"artist"}'), ('${B}', '{"role":"artist"}'),
    ('${C}', '{"role":"artist"}'), ('${D}', '{"role":"artist","locale":"en"}'),
    ('${NOROLE}', '{}'), ('${VENUE2}', '{"role":"venue"}');
`);

console.log('\nSign-up and profiles');
await expectRows('profile created with role from sign-up', VENUE, `select role, locale from profiles`, [], (r) => r.length === 1 && r[0].role === 'venue' && r[0].locale === 'fr');
await expectRows('you only see your own profile row', A, `select id from profiles`, [], (r) => r.length === 1 && r[0].id === A);
await expectRows('venue creates its venue profile', VENUE, `insert into venue_profiles (user_id, name, city, capacity) values ($1, 'La Dame de Canton', 'Paris', 250) returning id`, [VENUE], (r) => r.length === 1);
await expectError('an artist cannot create a venue profile', A, `insert into venue_profiles (user_id, name) values ($1, 'Fake venue')`, [A], 'row-level security');
await expectError('nobody can create a profile for someone else', VENUE, `insert into venue_profiles (user_id, name) values ($1, 'Squat')`, [A], 'row-level security');
for (const [u, name] of [[A, 'The Low End'], [B, 'Rue Oberkampf'], [C, 'Mira Sol'], [D, 'Les Marées']]) {
  await expectRows(`artist creates profile (${name})`, u, `insert into artist_profiles (user_id, name) values ($1, $2) returning id`, [u, name], (r) => r.length === 1);
}
await expectRows('choose_role sets a missing role once', NOROLE, `select choose_role('artist')`, [], () => true);
await expectError('choose_role cannot change it afterwards', NOROLE, `select choose_role('venue')`, [], 'role_already_set');
await expectRows('equipment tags are seeded (47, drum parts since 28 Nov)', A, `select count(*)::int as n from equipment_tags`, [], (r) => r[0].n === 47);
await expectRows('genre tags are seeded (20)', 'anon', `select count(*)::int as n from genre_tags`, [], (r) => r[0].n === 20);

const [{ id: venueId }] = await q(`select id from venue_profiles`);
const art = Object.fromEntries((await q(`select user_id, id from artist_profiles`)).map((r) => [r.user_id, r.id]));

console.log('\nPosting a Call');
await expectError('fixed rate needs an amount', VENUE, `insert into availabilities (venue_id, date, doors_time, pay_type, desired_artist_count) values ($1, current_date + 20, '20:00', 'fixed_rate', 2)`, [venueId], 'availabilities_pay_fields');
const [{ id: call }] = await expectRows('venue posts a Call for 2 acts', VENUE, `insert into availabilities (venue_id, title, date, doors_time, pay_type, pay_amount, desired_artist_count, status) values ($1, 'Indie night', current_date + 20, '20:00', 'fixed_rate', 100, 2, 'filled') returning id, status`, [venueId], (r) => r[0].status === 'open') ?? [{}];
await expectError('a second Call on the same night is refused', VENUE, `insert into availabilities (venue_id, date, doors_time, pay_type) values ($1, current_date + 20, '21:00', 'other')`, [venueId], 'availabilities_one_per_night_idx');
{
  const [{ id: dup }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type) values ($1, current_date + 21, '21:00', 'other') returning id`, [venueId]));
  await expectRows('the venue edits its Call (title, genres stay its own)', VENUE, `update availabilities set title = 'Folk night', doors_time = '20:30' where id = $1 returning title`, [dup], (r) => r[0]?.title === 'Folk night');
  await expectRows('another venue cannot edit it', VENUE2, `update availabilities set title = 'Mine now' where id = $1 returning id`, [dup], (r) => r.length === 0);
  await expectError('another venue cannot add genres to it', VENUE2, `insert into availability_genres (availability_id, genre_tag_id) values ($1, 1)`, [dup], 'row-level security');
  await expectRows('the venue cancels it', VENUE, `update availabilities set status = 'cancelled' where id = $1 returning status, cancelled_at is not null as stamped`, [dup], (r) => r[0]?.status === 'cancelled' && r[0]?.stamped);
  await expectRows('a cancelled Call cannot be reopened', VENUE, `update availabilities set status = 'open' where id = $1 returning status`, [dup], (r) => r[0]?.status === 'cancelled');
  await expectRows('the night can be posted again once cancelled', VENUE, `insert into availabilities (venue_id, date, doors_time, pay_type) values ($1, current_date + 21, '21:00', 'other') returning id`, [venueId], (r) => r.length === 1);
  await expectRows('artists do not see the cancelled Call', A, `select id from availabilities where id = $1`, [dup], (r) => r.length === 0);
  await expectRows('visitors do not either', 'anon', `select id from availabilities where id = $1`, [dup], (r) => r.length === 0);
  await expectError('a venue cannot delete a Call (it cancels)', VENUE, `delete from availabilities where id = $1`, [dup], 'permission denied');
  await as(VENUE, () => q(`update availabilities set status = 'cancelled' where date = current_date + 21 and venue_id = $1`, [venueId]));
}
await expectError('another user cannot post a Call for this venue', A, `insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount) values ($1, current_date + 5, '20:00', 'fixed_rate', 50)`, [venueId], 'row-level security');

console.log('\nLogged-out visitors');
await expectRows('visitors see the open Call', 'anon', `select id from availabilities`, [], (r) => r.length === 1);
await expectRows('visitors see the venue', 'anon', `select name from venue_profiles`, [], (r) => r.length === 1);
await expectError('visitors cannot see artists', 'anon', `select * from artist_profiles`, [], 'permission denied');
await expectError('visitors cannot see applications', 'anon', `select * from applications`, [], 'permission denied');
await expectError('visitors cannot apply', 'anon', `select apply_to_call($1)`, [call], 'permission denied');
await expectRows('visitors see the Call\'s date and title', 'anon', `select title, date, doors_time, min_audience from availabilities`, [], (r) => r[0]?.title === 'Indie night');
await expectError('visitors cannot see the pay (2 Dec)', 'anon', `select pay_type, pay_amount from availabilities`, [], 'permission denied');
await expectError('…nor the perks', 'anon', `select perks from availabilities`, [], 'permission denied');
await expectRows('logged-in artists see the pay', A, `select pay_amount from availabilities where id = $1`, [call], (r) => Number(r[0]?.pay_amount) === 100);

console.log('\nAudience');
await expectRows('an act states its usual audience', A, `update artist_profiles set usual_audience = '70_to_150' where user_id = $1 returning usual_audience`, [A], (r) => r[0]?.usual_audience === '70_to_150');
await expectRows('the venue asks for 70+ on the Call', VENUE, `update availabilities set min_audience = '70_to_150' where id = $1 returning min_audience`, [call], (r) => r[0]?.min_audience === '70_to_150');
await expectError('"up to 30" is not a minimum', VENUE, `update availabilities set min_audience = 'up_to_30' where id = $1`, [call], 'check constraint');
await expectRows('meeting the minimum is a comparison', A, `select (ap.usual_audience >= a.min_audience) as meets from artist_profiles ap, availabilities a where ap.user_id = $1 and a.id = $2`, [A, call], (r) => r[0]?.meets === true);

console.log('\nCapacity range');
await expectRows('the venue picks its capacity range', VENUE, `update venue_profiles set capacity_range = '200_to_500' where user_id = $1 returning capacity_range`, [VENUE], (r) => r[0]?.capacity_range === '200_to_500');
await expectRows('another account cannot change it', A, `update venue_profiles set capacity_range = 'under_50' where user_id = $1 returning id`, [VENUE], (r) => r.length === 0);
await expectRows('visitors see the range', 'anon', `select capacity_range from venue_profiles`, [], (r) => r[0]?.capacity_range === '200_to_500');
await expectRows('ranges compare, smallest first', 'anon', `select (capacity_range >= '100_to_200') as big from venue_profiles`, [], (r) => r[0]?.big === true);

console.log('\nApplying');
const appId = {};
for (const [u, label] of [[A, 'A'], [B, 'B'], [C, 'C']]) {
  const r = await expectRows(`artist ${label} applies`, u, `select apply_to_call($1, 'full_band', null, 'Happy to open the night') as id`, [call], (r) => !!r[0].id);
  appId[u] = r?.[0]?.id;
}
await expectError('applying twice is refused', A, `select apply_to_call($1)`, [call], 'already_applied');
await expectError('a venue cannot apply', VENUE, `select apply_to_call($1)`, [call], 'not_an_artist');
await expectRows('artist B cannot see artist A\'s application', B, `select id from applications where id = $1`, [appId[A]], (r) => r.length === 0);
await expectRows('the venue sees all 3 applications', VENUE, `select id from applications where availability_id = $1`, [call], (r) => r.length === 3);
await expectError('the app cannot update an application directly', VENUE, `update applications set status = 'accepted' where id = $1`, [appId[A]], 'permission denied');

console.log('\nMessaging rules');
const msg = (app, sender, u) => [`insert into messages (application_id, sender, sender_user_id, body) values ($1, $2, $3, 'hello') returning id`, [app, sender, u]];
await expectError('a pending artist cannot start a thread', A, ...msg(appId[A], 'artist', A), 'row-level security');
await expectRows('the venue can message a pending applicant', VENUE, ...msg(appId[A], 'venue', VENUE), (r) => r.length === 1);
await expectRows('the pending artist can reply once the venue wrote', A, ...msg(appId[A], 'artist', A), (r) => r.length === 1);
await expectError('an artist cannot post as the venue', A, ...msg(appId[A], 'venue', A), 'row-level security');
await expectError('artist B cannot write in A\'s thread', B, ...msg(appId[A], 'artist', B), 'row-level security');
await expectRows('artist B cannot read A\'s thread', B, `select id from messages where application_id = $1`, [appId[A]], (r) => r.length === 0);
await expectRows('mark_thread_read marks the other side\'s messages', VENUE, `select mark_thread_read($1)`, [appId[A]], () => true);
await expectRows('…so A\'s reply is read, the venue\'s own message is not', A, `select sender, read_at is not null as read from messages where application_id = $1 order by sender`, [appId[A]], (r) => r.find((m) => m.sender === 'artist').read && !r.find((m) => m.sender === 'venue').read);

console.log('\nApplication deadline');
const [{ id: closedCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount, applications_close_at) values ($1, current_date + 25, '20:00', 'fixed_rate', 90, now() - interval '1 hour') returning id`, [venueId]));
await expectError('applying after the deadline is refused', D, `select apply_to_call($1)`, [closedCall], 'applications_closed');
await expectRows('the Call stays visible after its deadline', D, `select id from availabilities where id = $1`, [closedCall], (r) => r.length === 1);
const [{ id: openCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount, applications_close_at) values ($1, current_date + 26, '20:00', 'fixed_rate', 90, now() + interval '3 days') returning id`, [venueId]));
await expectRows('applying before the deadline works', D, `select apply_to_call($1) as id`, [openCall], (r) => !!r[0].id);

console.log('\nShortlist and confirm');
await expectError('an artist cannot shortlist', A, `select shortlist_application($1)`, [appId[A]], 'not_your_call');
await expectError('confirming before shortlisting is refused', A, `select confirm_application($1)`, [appId[A]], 'not_shortlisted');
for (const u of [A, B, C]) await expectRows('venue shortlists', VENUE, `select shortlist_application($1)`, [appId[u]], () => true);
await expectRows('a shortlisted artist can start a thread', B, ...msg(appId[B], 'artist', B), (r) => r.length === 1);
await expectRows('artist A confirms first → still shortlisted', A, `select confirm_application($1) as s`, [appId[A]], (r) => r[0].s === 'retained');
await expectRows('venue confirms A → confirmed act', VENUE, `select confirm_application($1) as s`, [appId[A]], (r) => r[0].s === 'accepted');
await expectRows('the Call is now partially filled', VENUE, `select status from availabilities where id = $1`, [call], (r) => r[0].status === 'partially_filled');
await expectRows('a booking with A in the lineup exists', VENUE, `select ba.set_order from bookings b join booking_artists ba on ba.booking_id = b.id where b.availability_id = $1`, [call], (r) => r.length === 1 && r[0].set_order === 1);
await expectRows('an artist who did not apply sees the lineup of an open Call', D, `select ba.id from booking_artists ba`, [], (r) => r.length === 1);
await expectRows('venue confirms B first → waits for B', VENUE, `select confirm_application($1) as s`, [appId[B]], (r) => r[0].s === 'retained');
await expectRows('B confirms → confirmed act', B, `select confirm_application($1) as s`, [appId[B]], (r) => r[0].s === 'accepted');
await expectRows('the Call is now filled', VENUE, `select status from availabilities where id = $1`, [call], (r) => r[0].status === 'filled');
await expectRows('the lineup of a filled Call is hidden from outsiders', D, `select ba.id from booking_artists ba`, [], (r) => r.length === 0);
await expectRows('C confirms on their side', C, `select confirm_application($1) as s`, [appId[C]], (r) => r[0].s === 'retained');
await expectError('venue confirming C into a full lineup is refused', VENUE, `select confirm_application($1)`, [appId[C]], 'lineup_full');
await expectRows('venue raises acts wanted to 3 → partially filled again', VENUE, `update availabilities set desired_artist_count = 3 where id = $1 returning status`, [call], (r) => r[0].status === 'partially_filled');
await expectRows('now confirming C works', VENUE, `select confirm_application($1) as s`, [appId[C]], (r) => r[0].s === 'accepted');
await expectError('lowering acts wanted below the confirmed acts is refused', VENUE, `update availabilities set desired_artist_count = 2 where id = $1`, [call], 'desired_below_confirmed');
await expectError('a confirmed act cannot withdraw (they drop out instead)', C, `select withdraw_application($1)`, [appId[C]], 'cannot_withdraw');

console.log('\nDropping out of a confirmed gig');
const drop = (app, reason, message) => [`select drop_out_of_gig($1, $2, $3)`, [app, reason, message]];
await expectError('another artist cannot drop C out', B, ...drop(appId[C], 'illness', 'x'), 'not_your_application');
await expectError('the venue cannot drop an act out this way', VENUE, ...drop(appId[C], 'illness', 'x'), 'not_your_application');
await expectError('a reason from the list is required', C, ...drop(appId[C], 'bored', 'Sorry'), 'invalid_reason');
await expectError('a message is required', C, ...drop(appId[C], 'illness', '   '), 'message_required');
await expectRows('C drops out', C, ...drop(appId[C], 'illness', 'Our drummer broke his wrist. Really sorry.'), () => true);
await expectRows('C is marked dropped_out, with the reason', C, `select status, drop_out_reason, dropped_out_at is not null as stamped from applications where id = $1`, [appId[C]], (r) => r[0].status === 'dropped_out' && r[0].drop_out_reason === 'illness' && r[0].stamped);
await expectRows('C is off the lineup', VENUE, `select ba.application_id from booking_artists ba join bookings b on b.id = ba.booking_id where b.availability_id = $1`, [call], (r) => r.length === 2 && !r.some((x) => x.application_id === appId[C]));
await expectRows('the Call needs an act again', VENUE, `select status from availabilities where id = $1`, [call], (r) => r[0].status === 'partially_filled');
await expectRows('the venue gets C\'s message in their thread', VENUE, `select body from messages where application_id = $1 and sender = 'artist' order by created_at desc limit 1`, [appId[C]], (r) => r[0].body.startsWith('Our drummer'));
await expectRows('the venue can reply', VENUE, ...msg(appId[C], 'venue', VENUE), (r) => r.length === 1);
await expectRows('C can still answer in that thread', C, ...msg(appId[C], 'artist', C), (r) => r.length === 1);
await expectError('dropping out twice is refused', C, ...drop(appId[C], 'illness', 'again'), 'not_confirmed');
await expectError('C cannot re-apply to the same Call', C, `select apply_to_call($1)`, [call], 'already_applied');
await expectError('a pending artist cannot use drop out', D, ...drop(appId[D] ?? '00000000-0000-4000-8000-000000000000', 'other', 'x'), 'not_your_application');

console.log('\nRunning order');
await expectRows('venue sets a set time', VENUE, `update booking_artists set set_time = '21:30' where application_id = $1 returning id`, [appId[A]], (r) => r.length === 1);
await expectRows('an artist cannot change the running order', A, `update booking_artists set set_order = 9 where application_id = $1 returning id`, [appId[A]], (r) => r.length === 0);
await expectError('the venue cannot move an act to another booking', VENUE, `update booking_artists set booking_id = booking_id where application_id = $1`, [appId[A]], 'permission denied');

console.log('\nNot selected, Undo and withdrawing');
const [{ id: call2 }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, door_split_artist_percent, desired_artist_count) values ($1, current_date + 30, '21:00', 'door_split', 70, 2) returning id`, [venueId]));
const [{ id: d2 }] = await as(D, () => q(`select apply_to_call($1) as id`, [call2]));
await expectRows('venue moves D to Not selected', VENUE, `select decline_application($1)`, [d2], () => true);
await expectRows('Undo puts D back to pending', VENUE, `select undo_decline($1)`, [d2], () => true);
await expectRows('D withdraws', D, `select withdraw_application($1)`, [d2], () => true);
await expectError('the venue cannot message after the artist withdrew', VENUE, ...msg(d2, 'venue', VENUE), 'row-level security');
await expectRows('D can re-apply after withdrawing', D, `select apply_to_call($1) as id`, [call2], (r) => r[0].id === d2);

console.log('\nRecommendations');
const [{ id: call3 }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, desired_artist_count) values ($1, current_date + 40, '20:30', 'other', 2) returning id`, [venueId]));
const [{ id: a3 }] = await as(A, () => q(`select apply_to_call($1) as id`, [call3]));
await as(VENUE, () => q(`select shortlist_application($1), confirm_application($1)`, [a3]));
await as(A, () => q(`select confirm_application($1)`, [a3]));
await expectError('an artist not on the bill cannot recommend', B, `select recommend_artist($1, $2)`, [call3, art[D]], 'not_on_this_bill');
const [{ id: rec } = {}] = await expectRows('A (on the bill) recommends D', A, `select recommend_artist($1, $2) as id`, [call3, art[D]], (r) => !!r[0].id) ?? [];
await expectRows('D does not see the recommendation', D, `select id from recommendations`, [], (r) => r.length === 0);
await expectRows('venue approves it', VENUE, `select review_recommendation($1, true)`, [rec], () => true);
await expectRows('D now has a shortlisted application, venue already confirmed', D, `select status, initiated_by, venue_confirmed, referred_by_artist_id = $2 as referred from applications where availability_id = $1`, [call3, art[A]], (r) => r[0].status === 'retained' && r[0].initiated_by === 'venue' && r[0].venue_confirmed && r[0].referred);
const [{ id: d3 }] = await as(D, () => q(`select id from applications where availability_id = $1`, [call3]));
await expectRows('D confirms → confirmed act, Call filled', D, `select confirm_application($1) as s`, [d3], (r) => r[0].s === 'accepted');

console.log('\nStorage: photos and riders');
await as(VENUE2, () => q(`insert into venue_profiles (user_id, name) values ($1, 'Le Truskel')`, [VENUE2]));
const put = (bucket, path) => [`insert into storage.objects (bucket_id, name) values ($1, $2) returning id`, [bucket, path]];
await expectRows('five buckets exist (posters since 28 Nov, past gig proofs since 6 Dec), only venue photos are public', A, `select id, public from storage.buckets order by id`, [], (r) => r.length === 5 && r.filter((b) => b.public).length === 1 && r.find((b) => b.id === 'venue-photos').public && !r.find((b) => b.id === 'riders').public);
await expectRows('venue uploads a photo to its folder', VENUE, ...put('venue-photos', `${venueId}/stage.jpg`), (r) => r.length === 1);
await expectError('venue cannot upload into another venue\'s folder', VENUE2, ...put('venue-photos', `${venueId}/fake.jpg`), 'row-level security');
await expectError('an artist cannot upload venue photos', A, ...put('venue-photos', `${venueId}/a.jpg`), 'row-level security');
await expectRows('visitors can see venue photos', 'anon', `select name from storage.objects where bucket_id = 'venue-photos'`, [], (r) => r.length === 1);
await expectRows('artist A uploads a photo', A, ...put('artist-photos', `${art[A]}/live.jpg`), (r) => r.length === 1);
await expectError('artist B cannot upload into A\'s folder', B, ...put('artist-photos', `${art[A]}/x.jpg`), 'row-level security');
await expectRows('visitors cannot see artist photos', 'anon', `select name from storage.objects where bucket_id = 'artist-photos'`, [], (r) => r.length === 0);
await expectRows('logged-in users can see artist photos', VENUE2, `select name from storage.objects where bucket_id = 'artist-photos'`, [], (r) => r.length === 1);
await expectRows('artist A uploads a rider', A, ...put('riders', `${art[A]}/rider.pdf`), (r) => r.length === 1);
await expectRows('artist B cannot read A\'s rider', B, `select name from storage.objects where bucket_id = 'riders'`, [], (r) => r.length === 0);
await expectRows('the venue A applied to can read A\'s rider', VENUE, `select name from storage.objects where bucket_id = 'riders'`, [], (r) => r.length === 1);
await expectRows('a venue A never applied to cannot', VENUE2, `select name from storage.objects where bucket_id = 'riders'`, [], (r) => r.length === 0);
await expectRows('visitors cannot read riders', 'anon', `select name from storage.objects where bucket_id = 'riders'`, [], (r) => r.length === 0);
await expectRows('an odd path does not break the rider query', A, ...put('riders', `${art[A]}/old/rider-v1.pdf`), (r) => r.length === 1);
await expectRows('artist B cannot delete A\'s photo', B, `delete from storage.objects where bucket_id = 'artist-photos' returning id`, [], (r) => r.length === 0);
await expectRows('artist A deletes their own photo', A, `delete from storage.objects where bucket_id = 'artist-photos' returning id`, [], (r) => r.length === 1);

console.log('\nPast gigs with proof');
const [{ id: oldArt }] = await q(`select id from artist_profiles where user_id = $1`, [OLDACT]);
await expectRows('saved venue names became gigs waiting for proof (repeats and blanks dropped)', OLDACT, `select venue_name, status, town, played_on from past_gigs order by venue_name`, [], (r) => r.length === 2 && r.every((g) => g.status === 'waiting_for_proof' && g.town === null && g.played_on === null) && r[0].venue_name === 'La Dame de Canton');
await expectError('previous_gigs is gone', OLDACT, `select previous_gigs from artist_profiles`, [], 'previous_gigs');
const gig = (u, fields) => as(u, () => q(`insert into past_gigs (artist_id, venue_name, town, played_on, proof_path, proof_url) values ($1, $2, $3, $4, $5, $6) returning id, status`, [art[u], fields.venue ?? 'Le Truskel', fields.town ?? 'Paris', fields.date ?? '2025-03-14', fields.path ?? null, fields.url ?? null]));
const [noProof] = await expectRows('A adds a gig without proof: waiting for proof', A, `insert into past_gigs (artist_id, venue_name, town, played_on) values ($1, 'Supersonic', 'Paris', '2025-05-02') returning id, status`, [art[A]], (r) => r[0]?.status === 'waiting_for_proof') ?? [{}];
const [withLink] = (await gig(A, { url: 'https://www.instagram.com/p/abc' }));
await expectRows('A adds a gig with a link: to check', A, `select status from past_gigs where id = $1`, [withLink.id], (r) => r[0]?.status === 'to_check');
await expectRows('A adds a gig with a file in its own folder: to check', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_path) values ($1, 'Les Vinyles', 'Rennes', '2024-11-20', $2) returning status`, [art[A], `${art[A]}/poster.jpg`], (r) => r[0]?.status === 'to_check');
await expectError('proof in another act\'s folder is refused', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_path) values ($1, 'X', 'Paris', '2024-01-01', $2)`, [art[A], `${art[B]}/poster.jpg`], 'past_gigs_proof_path_check');
await expectError('a non-https link is refused', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_url) values ($1, 'X', 'Paris', '2024-01-01', 'javascript:alert(1)')`, [art[A]], 'past_gigs_proof_url_check');
await expectError('proof needs a town and a date', A, `insert into past_gigs (artist_id, venue_name, proof_url) values ($1, 'X', 'https://example.com/x')`, [art[A]], 'past_gigs_proof_needs_town_and_date');
await expectError('a gig in the future is refused', A, `insert into past_gigs (artist_id, venue_name, town, played_on) values ($1, 'X', 'Paris', current_date + 3)`, [art[A]], 'past_gig_in_future');
await expectError('an act cannot add a gig to another act', B, `insert into past_gigs (artist_id, venue_name, town, played_on) values ($1, 'X', 'Paris', '2024-01-01')`, [art[A]], 'row-level security');
await expectError('a venue cannot add past gigs', VENUE, `insert into past_gigs (artist_id, venue_name, town, played_on) values ($1, 'X', 'Paris', '2024-01-01')`, [art[A]], 'row-level security');
await expectError('the act cannot mark its own gig valid', A, `update past_gigs set status = 'valid' where id = $1`, [withLink.id], 'permission denied');
await expectError('…nor write a check reason', A, `update past_gigs set check_reason = 'ok' where id = $1`, [withLink.id], 'permission denied');
await expectError('…nor insert one already valid', A, `insert into past_gigs (artist_id, venue_name, status) values ($1, 'X', 'valid')`, [art[A]], 'permission denied');
await expectRows('A sees all its gigs', A, `select status from past_gigs`, [], (r) => r.length === 3);
await expectRows('a venue sees none of A\'s unchecked gigs', VENUE, `select id from past_gigs where artist_id = $1`, [art[A]], (r) => r.length === 0);
await expectRows('another act sees none either', B, `select id from past_gigs where artist_id = $1`, [art[A]], (r) => r.length === 0);
await expectError('visitors cannot see past gigs', 'anon', `select * from past_gigs`, [], 'permission denied');
await q(`update past_gigs set status = 'valid', checked_by = 'claude-test', checked_at = now() where id = $1`, [withLink.id]);
await expectRows('once the check marks it valid, a venue sees it', VENUE, `select venue_name, status from past_gigs where artist_id = $1`, [art[A]], (r) => r.length === 1 && r[0].status === 'valid');
await expectRows('…and other acts too', B, `select id from past_gigs where artist_id = $1`, [art[A]], (r) => r.length === 1);
await expectError('…but still not visitors', 'anon', `select id from past_gigs`, [], 'permission denied');
await expectRows('a venue cannot change it', VENUE, `update past_gigs set venue_name = 'Fake' where id = $1 returning id`, [withLink.id], (r) => r.length === 0);
await expectRows('a venue cannot delete it', VENUE, `delete from past_gigs where id = $1 returning id`, [withLink.id], (r) => r.length === 0);
await expectRows('changing the date of a checked gig sends it back to be checked', A, `update past_gigs set played_on = '2025-03-15' where id = $1 returning status`, [withLink.id], (r) => r[0]?.status === 'to_check');
await expectRows('…and clears when it was checked', A, `select checked_at from my_past_gigs() where id = $1`, [withLink.id], (r) => r[0]?.checked_at === null);
await expectRows('…so venues no longer see it', VENUE, `select id from past_gigs where artist_id = $1`, [art[A]], (r) => r.length === 0);
await expectRows('adding proof later moves it to check', A, `update past_gigs set proof_url = 'https://www.facebook.com/events/1' where id = $1 returning status`, [noProof.id], (r) => r[0]?.status === 'to_check');
await expectRows('removing the proof puts it back to waiting', A, `update past_gigs set proof_url = null where id = $1 returning status`, [noProof.id], (r) => r[0]?.status === 'waiting_for_proof');
await expectRows('the old act fills in town and date for a carried-over name', OLDACT, `update past_gigs set town = 'Paris', played_on = '2023-06-21' where artist_id = $1 and venue_name = 'Supersonic' returning status`, [oldArt], (r) => r[0]?.status === 'waiting_for_proof');
await expectRows('A deletes its own gig', A, `delete from past_gigs where id = $1 returning id`, [noProof.id], (r) => r.length === 1);
await expectRows('the proofs bucket exists and is private', A, `select public from storage.buckets where id = 'past-gig-proofs'`, [], (r) => r.length === 1 && r[0].public === false);
await expectRows('A uploads a proof into its folder', A, ...put('past-gig-proofs', `${art[A]}/poster.jpg`), (r) => r.length === 1);
await expectError('B cannot upload into A\'s folder', B, ...put('past-gig-proofs', `${art[A]}/fake.jpg`), 'row-level security');
await expectRows('A reads its proof', A, `select name from storage.objects where bucket_id = 'past-gig-proofs'`, [], (r) => r.length === 1);
await expectRows('B cannot read A\'s proof', B, `select name from storage.objects where bucket_id = 'past-gig-proofs'`, [], (r) => r.length === 0);
await expectRows('a venue cannot read A\'s proof', VENUE, `select name from storage.objects where bucket_id = 'past-gig-proofs'`, [], (r) => r.length === 0);
await expectRows('visitors cannot read proofs', 'anon', `select name from storage.objects where bucket_id = 'past-gig-proofs'`, [], (r) => r.length === 0);
await expectRows('B cannot delete A\'s proof', B, `delete from storage.objects where bucket_id = 'past-gig-proofs' returning id`, [], (r) => r.length === 0);

console.log('\nCancelling');
await expectRows('venue cancels the first Call', VENUE, `update availabilities set status = 'cancelled' where id = $1 returning status, cancelled_at is not null as stamped`, [call], (r) => r[0].status === 'cancelled' && r[0].stamped);
await expectRows('a cancelled Call cannot be reopened', VENUE, `update availabilities set status = 'open' where id = $1 returning status`, [call], (r) => r[0].status === 'cancelled');
await expectRows('artists who applied still see it (cancelled banner)', A, `select id from availabilities where id = $1`, [call], (r) => r.length === 1);
await expectRows('others no longer see it', D, `select id from availabilities where id = $1`, [call], (r) => r.length === 0);
await expectRows('visitors see open Calls but not the cancelled one', 'anon', `select id from availabilities`, [], (r) => r.some((c) => c.id === call2) && !r.some((c) => c.id === call));

console.log('\nVenue type and gear');
await expectRows('venue sets its venue type', VENUE, `update venue_profiles set venue_type = 'bar' where id = $1 returning venue_type`, [venueId], (r) => r[0].venue_type === 'bar');
await expectRows('the gear list is seeded', A, `select count(*)::int as n from gear_models where status = 'listed'`, [], (r) => r[0].n > 250);
await expectRows('visitors can read the gear list', 'anon', `select brand from gear_models where model = 'SM58'`, [], (r) => r.length === 1);
const [{ id: comboTag }] = await q(`select id from equipment_tags where slug = 'guitar-combo-amp'`);
const [{ id: twin }] = await q(`select id from gear_models where model like 'Twin Reverb%'`);
await expectError('gear needs the tag ticked first', VENUE, `insert into venue_gear (venue_id, equipment_tag_id, gear_model_id) values ($1, $2, $3)`, [venueId, comboTag, twin], 'foreign key');
await as(VENUE, () => q(`insert into venue_equipment (venue_id, equipment_tag_id) values ($1, $2)`, [venueId, comboTag]));
await expectRows('venue adds its exact amp', VENUE, `insert into venue_gear (venue_id, equipment_tag_id, gear_model_id, quantity, notes) values ($1, $2, $3, 2, 'Reverb tank a bit noisy') returning id`, [venueId, comboTag, twin], (r) => r.length === 1);
await expectError('another venue cannot add gear to it', VENUE2, `insert into venue_gear (venue_id, equipment_tag_id, gear_model_id) values ($1, $2, $3)`, [venueId, comboTag, twin], 'row-level security');
await expectRows('artists and visitors see the venue gear', 'anon', `select g.quantity, m.brand from venue_gear g join gear_models m on m.id = g.gear_model_id`, [], (r) => r.length === 1 && r[0].brand === 'Fender');
const [{ id: venue2Id }] = await q(`select id from venue_profiles where user_id = $1`, [VENUE2]);
await expectRows('a venue suggests a missing model', VENUE, `insert into gear_models (equipment_tag_id, brand, model, status, suggested_by) values ($1, 'Supro', 'Delta King 12', 'suggested', $2) returning id`, [comboTag, venueId], (r) => r.length === 1);
await expectError('a venue cannot add a model as listed', VENUE, `insert into gear_models (equipment_tag_id, brand, model, status, suggested_by) values ($1, 'Fake', 'Amp', 'listed', $2)`, [comboTag, venueId], 'row-level security');
await expectError('a venue cannot suggest in another venue\'s name', VENUE, `insert into gear_models (equipment_tag_id, brand, model, status, suggested_by) values ($1, 'Fake', 'Amp 2', 'suggested', $2)`, [comboTag, venue2Id], 'row-level security');
await expectError('the same model cannot be listed twice', VENUE, `insert into gear_models (equipment_tag_id, brand, model, status, suggested_by) values ($1, 'fender', 'twin reverb (''65 reissue)', 'suggested', $2)`, [comboTag, venueId], 'duplicate key');
await expectRows('unticking the amp removes its details', VENUE, `delete from venue_equipment where venue_id = $1 and equipment_tag_id = $2 returning 1`, [venueId, comboTag], (r) => r.length === 1);
await expectRows('the details are gone', VENUE, `select id from venue_gear`, [], (r) => r.length === 0);

console.log('\nGig details');
await expectRows('venue adds a load-in note', VENUE, `update venue_profiles set load_in_notes = 'Side door, rue Lacuée' where id = $1 returning id`, [venueId], (r) => r.length === 1);
const [{ id: tom }] = await expectRows('venue saves a contact for the night', VENUE, `insert into venue_contacts (venue_id, name, role, phone) values ($1, 'Tom', 'Sound engineer', '+33 6 00 00 00 00') returning id`, [venueId], (r) => r.length === 1) ?? [{}];
await expectError('another venue cannot add a contact for it', VENUE2, `insert into venue_contacts (venue_id, name) values ($1, 'Eve')`, [venueId], 'row-level security');
await expectRows('venue attaches Tom to a Call and says when it pays', VENUE, `update availabilities set night_contact_id = $1, pay_timing = 'on_the_night' where id = $2 returning night_contact_id`, [tom, call3], (r) => r[0].night_contact_id === tom);
const [{ id: eve }] = await as(VENUE2, () => q(`insert into venue_contacts (venue_id, name) values ($1, 'Eve') returning id`, [venue2Id]));
await expectError('a Call cannot use another venue\'s contact', VENUE, `update availabilities set night_contact_id = $1 where id = $2`, [eve, call3], 'foreign key');
await expectRows('an act confirmed on that Call sees Tom', A, `select name, phone from venue_contacts`, [], (r) => r.length === 1 && r[0].name === 'Tom');
await expectRows('an act not on that Call does not', B, `select name from venue_contacts`, [], (r) => r.length === 0);
await expectRows('another venue does not see Tom', VENUE2, `select name from venue_contacts where id = $1`, [tom], (r) => r.length === 0);
await expectError('visitors cannot read contacts', 'anon', `select name from venue_contacts`, [], 'permission denied');
await expectRows('deleting the contact clears it from the Call', VENUE, `delete from venue_contacts where id = $1 returning id`, [tom], (r) => r.length === 1);
await expectRows('the Call keeps its venue, without a contact', VENUE, `select venue_id, night_contact_id from availabilities where id = $1`, [call3], (r) => r[0].venue_id === venueId && r[0].night_contact_id === null);
await expectRows('artist adds a video link', A, `update artist_profiles set video_links = '[{"provider":"youtube","url":"https://youtu.be/x"}]' where user_id = $1 returning video_links`, [A], (r) => r[0].video_links.length === 1);

console.log('\nNotifications');
// Everything above has already produced notifications; check who got what.
const kinds = async (u) => (await as(u, () => q(`select kind from notifications`))).map((r) => r.kind);
const count = (list, kind) => list.filter((k) => k === kind).length;
const venueKinds = await kinds(VENUE);
const venueApplied = count(venueKinds, 'applied');
if (venueApplied === 7) ok('the venue heard about every application (re-applying included)'); else fail('the venue heard about every application (re-applying included)', `got ${venueApplied}`);
['withdrew', 'dropped_out', 'recommended', 'act_confirmed', 'lineup_complete'].forEach((k) =>
  venueKinds.includes(k) ? ok(`the venue got "${k}"`) : fail(`the venue got "${k}"`, JSON.stringify(venueKinds)));
if (!venueKinds.includes('message')) ok('artists\' messages don\'t notify the venue (Inbox counts them)'); else fail('artists\' messages don\'t notify the venue (Inbox counts them)', JSON.stringify(venueKinds));
const aKinds = await kinds(A);
['shortlisted', 'confirmed', 'message', 'cancelled'].forEach((k) =>
  aKinds.includes(k) ? ok(`artist A got "${k}"`) : fail(`artist A got "${k}"`, JSON.stringify(aKinds)));
// D's "not selected" was undone straight away, so its notice was taken back (12 Dec 2026).
await expectRows('D\'s undone "not selected" notice is gone; D got a proposal recommended by A', D, `select kind, referred_by_artist_id from notifications where kind in ('not_selected', 'proposal')`, [], (r) => !r.some((n) => n.kind === 'not_selected') && r.some((n) => n.kind === 'proposal' && n.referred_by_artist_id === art[A]));
await expectRows('D was not told about the recommendation before the venue approved it', D, `select kind from notifications where kind = 'recommended'`, [], (r) => r.length === 0);
const cancelledTo = (await q(`select recipient_user_id as u from notifications where kind = 'cancelled' and availability_id = $1`, [call])).map((r) => r.u).sort();
if (JSON.stringify(cancelledTo) === JSON.stringify([A, B].sort())) ok('cancelling tells the acts on the bill, not the one who dropped out'); else fail('cancelling tells the acts on the bill, not the one who dropped out', JSON.stringify(cancelledTo));
await expectRows('C heard the venue\'s reply after dropping out', C, `select kind from notifications where kind = 'message'`, [], (r) => r.length === 1);
await expectRows('B cannot see A\'s notifications', B, `select id from notifications where recipient_user_id = $1`, [A], (r) => r.length === 0);
await expectError('visitors cannot read notifications', 'anon', `select id from notifications`, [], 'permission denied');
await expectError('nobody can create a notification through the API', A, `insert into notifications (recipient_user_id, kind) values ($1, 'confirmed')`, [B], 'permission denied');
await expectError('you cannot change what a notification says', A, `update notifications set kind = 'confirmed'`, [], 'permission denied');
await expectRows('you can mark one of yours as read', A, `update notifications set read_at = now() where id = (select id from notifications where read_at is null limit 1) returning id`, [], (r) => r.length === 1);
await expectRows('you cannot mark someone else\'s', B, `update notifications set read_at = now() where recipient_user_id = $1 returning id`, [A], (r) => r.length === 0);
await expectRows('Mark all as read', A, `select mark_all_notifications_read()`, [], () => true);
await expectRows('…leaves nothing unread for A', A, `select id from notifications where read_at is null`, [], (r) => r.length === 0);
await expectRows('…and B\'s stay unread', B, `select id from notifications where read_at is null`, [], (r) => r.length > 0);
await expectError('you cannot delete notifications', A, `delete from notifications`, [], 'permission denied');

await expectRows('A follows the venue', A, `insert into follows (artist_id, venue_id) values ($1, $2) returning venue_id`, [art[A], venueId], (r) => r.length === 1);
const [{ id: callSoon }] = await as(VENUE, () => q(`insert into availabilities (venue_id, title, date, doors_time, pay_type, pay_amount, applications_close_at) values ($1, 'Rock night', current_date + 12, '21:00', 'fixed_rate', 100, now() + interval '12 hours') returning id`, [venueId]));
await expectRows('a followed venue posting a Call tells A', A, `select kind from notifications where availability_id = $1`, [callSoon], (r) => r.length === 1 && r[0].kind === 'new_call');
await expectRows('…but not artists who don\'t follow it', B, `select id from notifications where availability_id = $1`, [callSoon], (r) => r.length === 0);
await expectError('only the scheduler runs the daily job', A, `select run_daily_notifications()`, [], 'permission denied');
await q(`select run_daily_notifications()`);
await q(`select run_daily_notifications()`); // twice on purpose: deadline notices are sent once
await expectRows('"applications close tomorrow" reaches A, once', A, `select id from notifications where kind = 'closing_soon' and availability_id = $1`, [callSoon], (r) => r.length === 1);
await expectRows('"applications closed" reaches the venue, once', VENUE, `select id from notifications where kind = 'applications_closed' and availability_id = $1`, [closedCall], (r) => r.length === 1);
await q(`update notifications set created_at = now() - interval '31 days' where recipient_user_id = $1 and kind = 'new_call'`, [A]);
await q(`select run_daily_notifications()`);
await expectRows('notifications older than 30 days are deleted', A, `select id from notifications where kind = 'new_call'`, [], (r) => r.length === 0);

console.log('\nLineup per member');
const tagId = async (slug) => (await q(`select id from equipment_tags where slug = $1`, [slug]))[0].id;
const [pa, bassAmp, drumKit, guitarAmp] = await Promise.all(['main-pa-speakers', 'bass-combo-amp', 'full-drum-kit', 'guitar-combo-amp'].map(tagId));
const addMember = (u, name, instruments, position) => as(u, () => q(`insert into artist_members (artist_id, name, instruments, position) values ($1, $2, $3, $4) returning id`, [art[A], name, instruments, position]));
const [{ id: sam }] = await addMember(A, 'Sam', ['Vocals', 'Guitar'], 0);
const [{ id: jo }] = await addMember(A, 'Jo', ['Bass'], 1);
const [{ id: lou }] = await addMember(A, 'Lou', ['Drums'], 2);
await expectRows('A describes three members', B, `select name from artist_members where artist_id = $1 order by position`, [art[A]], (r) => r.map((m) => m.name).join() === 'Sam,Jo,Lou');
await expectError('B cannot add a member to A', B, `insert into artist_members (artist_id, name, instruments) values ($1, 'Fake', '{Kazoo}')`, [art[A]], 'row-level security');
await expectError('a member plays at least one instrument', A, `insert into artist_members (artist_id, name, instruments) values ($1, 'Nobody', '{}')`, [art[A]], 'check constraint');
await as(A, () => q(`delete from artist_backline_requirements where artist_id = $1`, [art[A]]));
const need = (tag, member) => [`insert into artist_backline_requirements (artist_id, equipment_tag_id, member_id) values ($1, $2, $3) returning id`, [art[A], tag, member]];
await expectRows('the act needs a PA (no member)', A, ...need(pa, null), (r) => r.length === 1);
await expectRows('Jo needs a bass amp', A, ...need(bassAmp, jo), (r) => r.length === 1);
await expectRows('Lou needs a drum kit', A, ...need(drumKit, lou), (r) => r.length === 1);
await expectRows('Sam needs a guitar amp', A, ...need(guitarAmp, sam), (r) => r.length === 1);
await expectError('the act can\'t list the PA twice', A, ...need(pa, null), 'duplicate key');
await expectError('B cannot attach a need to A\'s member', B, `insert into artist_backline_requirements (artist_id, equipment_tag_id, member_id) values ($1, $2, $3)`, [art[B], pa, sam], 'foreign key');
const needsOf = (u, app) => as(u, () => q(`select equipment_tag_id as t from application_needs($1) order by 1`, [app]));
const ids = (rows) => rows.map((r) => r.t).sort((a, b) => a - b).join();
let n = await needsOf(A, a3);
if (ids(n) === [pa, bassAmp, drumKit, guitarAmp].sort((a, b) => a - b).join()) ok('with no lineup set, a Call needs everything'); else fail('with no lineup set, a Call needs everything', JSON.stringify(n));
await expectRows('A says Sam and Lou play this Call', A, `insert into application_members (application_id, artist_id, member_id) values ($1, $2, $3), ($1, $2, $4) returning member_id`, [a3, art[A], sam, lou], (r) => r.length === 2);
n = await needsOf(VENUE, a3);
if (ids(n) === [pa, drumKit, guitarAmp].sort((a, b) => a - b).join()) ok('…so the venue sees no bass amp for that Call'); else fail('…so the venue sees no bass amp for that Call', JSON.stringify(n));
await expectRows('the venue sees who\'s coming', VENUE, `select member_id from application_members where application_id = $1`, [a3], (r) => r.length === 2);
await expectRows('another act does not', B, `select member_id from application_members where application_id = $1`, [a3], (r) => r.length === 0);
await expectError('B cannot change A\'s lineup', B, `insert into application_members (application_id, artist_id, member_id) values ($1, $2, $3)`, [a3, art[A], jo], 'row-level security');
await expectError('no lineup changes on a cancelled Call', A, `insert into application_members (application_id, artist_id, member_id) values ($1, $2, $3)`, [appId[A], art[A], jo], 'row-level security');
await expectRows('A moves the guitar amp from Sam to the whole act', A, `update artist_backline_requirements set member_id = null where member_id = $1 returning id`, [sam], (r) => r.length === 1);
await expectRows('Jo leaves the band', A, `delete from artist_members where id = $1 returning id`, [jo], (r) => r.length === 1);
await expectRows('…and Jo\'s bass amp goes with them', A, `select id from artist_backline_requirements where equipment_tag_id = $1 and artist_id = $2`, [bassAmp, art[A]], (r) => r.length === 0);

console.log('\nNeeds for one night');
const [kickPedal, cymbalsTag] = await Promise.all(['kick-pedal', 'cymbals'].map(tagId));
await expectRows('the drum kit is split into parts (kick drum, toms, kick pedal…)', A, `select slug from equipment_tags where category = 'backline_drums' order by slug`, [], (r) => ['kick-drum', 'toms', 'kick-pedal', 'cymbals'].every((x) => r.some((t) => t.slug === x)));
await expectRows('this night, A brings its own guitar amp', A, `insert into application_need_changes (application_id, artist_id, equipment_tag_id, change) values ($1, $2, $3, 'remove') returning change`, [a3, art[A], guitarAmp], (r) => r.length === 1);
await expectRows('and needs a kick pedal', A, `insert into application_need_changes (application_id, artist_id, equipment_tag_id, change) values ($1, $2, $3, 'add') returning change`, [a3, art[A], kickPedal], (r) => r.length === 1);
n = await needsOf(VENUE, a3);
if (ids(n) === [pa, drumKit, kickPedal].sort((a, b) => a - b).join()) ok('the venue sees that night\'s needs, changes applied'); else fail('the venue sees that night\'s needs, changes applied', JSON.stringify(n));
await expectError('B cannot change A\'s needs for a night', B, `insert into application_need_changes (application_id, artist_id, equipment_tag_id, change) values ($1, $2, $3, 'add')`, [a3, art[A], cymbalsTag], 'row-level security');
await expectError('a change is add or remove', A, `insert into application_need_changes (application_id, artist_id, equipment_tag_id, change) values ($1, $2, $3, 'maybe')`, [a3, art[A], cymbalsTag], 'check constraint');
await expectRows('A undoes the guitar amp change', A, `delete from application_need_changes where application_id = $1 and equipment_tag_id = $2 returning 1`, [a3, guitarAmp], (r) => r.length === 1);

console.log('\nPoster for the night');
await expectRows('the venue adds a poster to a Call', VENUE, ...put('posters', `${call3}/poster.jpg`), (r) => r.length === 1);
await expectRows('and records it on the Call', VENUE, `update availabilities set poster_path = $1 where id = $2 returning poster_path`, [`${call3}/poster.jpg`, call3], (r) => r.length === 1);
await expectRows('an act on that bill sees the poster', A, `select name from storage.objects where bucket_id = 'posters'`, [], (r) => r.length === 1);
await expectRows('an act not on the bill does not', B, `select name from storage.objects where bucket_id = 'posters'`, [], (r) => r.length === 0);
await expectRows('another venue does not', VENUE2, `select name from storage.objects where bucket_id = 'posters'`, [], (r) => r.length === 0);
await expectError('an act cannot upload a poster', A, ...put('posters', `${call3}/mine.jpg`), 'row-level security');
await expectError('another venue cannot upload to this Call', VENUE2, ...put('posters', `${call3}/fake.jpg`), 'row-level security');
await expectRows('an act cannot delete the poster', A, `delete from storage.objects where bucket_id = 'posters' returning id`, [], (r) => r.length === 0);
await expectRows('the venue replaces it by deleting the old one', VENUE, `delete from storage.objects where bucket_id = 'posters' returning id`, [], (r) => r.length === 1);

console.log('\nGroup chat for the night');
const chatErr = (name, u, artist) => expectError(name, u, `insert into gig_chat_messages (availability_id, sender_user_id, sender_artist_id, body) values ($1, $2, $3, 'hi')`, [call3, u, artist], 'row-level security');
await chatErr('an act on the bill cannot open the chat', A, art[A]);
await chatErr('another venue cannot write in it', VENUE2, null);
await expectRows('the venue opens the chat with a first message', VENUE, `insert into gig_chat_messages (availability_id, sender_user_id, body) values ($1, $2, 'Load-in at 18:00 for everyone') returning id`, [call3, VENUE], (r) => r.length === 1);
await expectRows('acts on the bill see it', D, `select body from gig_chat_messages where availability_id = $1`, [call3], (r) => r.length === 1);
await expectRows('an act not on the bill does not', B, `select body from gig_chat_messages`, [], (r) => r.length === 0);
await expectRows('an act on the bill replies', A, `insert into gig_chat_messages (availability_id, sender_user_id, sender_artist_id, body) values ($1, $2, $3, 'We bring the bass amp') returning id`, [call3, A, art[A]], (r) => r.length === 1);
await chatErr('an act cannot write as another act', A, art[D]);
await chatErr('an act cannot write as the venue', A, null);
await chatErr('an act not on the bill cannot write', B, art[B]);
await expectRows('the others hear about it once a day, not per message', D, `select kind from notifications where kind = 'group_message'`, [], (r) => r.length === 1);
await expectRows('the writer is not told about their own message', VENUE, `select kind from notifications where kind = 'group_message'`, [], (r) => r.length === 1);
await expectRows('A heard about the venue\'s message', A, `select kind from notifications where kind = 'group_message'`, [], (r) => r.length === 1);
await expectRows('D marks the chat read', D, `select mark_gig_chat_read($1)`, [call3], () => true);
await expectRows('…and sees only its own read marker', D, `select user_id from gig_chat_reads`, [], (r) => r.length === 1 && r[0].user_id === D);
await expectError('B cannot mark a chat it is not in', B, `select mark_gig_chat_read($1)`, [call3], 'not_in_this_chat');
await expectError('messages cannot be edited', A, `update gig_chat_messages set body = 'changed'`, [], 'permission denied');

console.log('\nSettings');
await expectRows('a person changes their language', A, `update profiles set locale = 'en' where id = $1 returning locale`, [A], (r) => r.length === 1 && r[0].locale === 'en');
await expectRows('…and turns the daily email off', A, `update profiles set email_digest = false where id = $1 returning email_digest`, [A], (r) => r[0]?.email_digest === false);
await expectRows('nobody changes someone else\'s settings', B, `update profiles set locale = 'en' where id = $1 returning id`, [A], (r) => r.length === 0);
await expectError('the role cannot be changed from Settings', A, `update profiles set role = 'venue' where id = $1`, [A], 'permission denied');
await expectRows('B turns off group chat notifications', B, `insert into muted_notifications (user_id, kind) values ($1, 'group_message') returning kind`, [B], (r) => r.length === 1);
await expectError('nobody mutes for someone else', B, `insert into muted_notifications (user_id, kind) values ($1, 'shortlisted')`, [A], 'row-level security');
await expectError('"you\'re on the lineup" cannot be turned off', B, `insert into muted_notifications (user_id, kind) values ($1, 'confirmed')`, [B], 'always_on');
await expectError('"an act dropped out" cannot be turned off', VENUE, `insert into muted_notifications (user_id, kind) values ($1, 'dropped_out')`, [VENUE], 'always_on');
await expectRows('each person sees only their own muted kinds', A, `select kind from muted_notifications`, [], (r) => r.length === 0);
await expectRows('the venue mutes new applications', VENUE, `insert into muted_notifications (user_id, kind) values ($1, 'applied') returning kind`, [VENUE], (r) => r.length === 1);
const appliedBefore = count(await kinds(VENUE), 'applied');
const [{ id: muteCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount) values ($1, current_date + 50, '20:00', 'fixed_rate', 80) returning id`, [venueId]));
await as(B, () => q(`select apply_to_call($1)`, [muteCall]));
await expectRows('…and is not told about the next one', VENUE, `select count(*)::int as n from notifications where kind = 'applied'`, [], (r) => r[0].n === appliedBefore);
await expectRows('the venue turns it back on', VENUE, `delete from muted_notifications where kind = 'applied' returning kind`, [], (r) => r.length === 1);

console.log('\nDeleting an account');
const [{ id: delCall }] = await as(VENUE2, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount) values ($1, current_date + 15, '20:00', 'fixed_rate', 80) returning id`, [venue2Id]));
const [{ id: cApp }] = await as(C, () => q(`select apply_to_call($1) as id`, [delCall]));
await expectRows('the venue cancels its upcoming Calls before deleting', VENUE2, `select prepare_account_deletion()`, [], () => true);
await expectRows('…so the Call is cancelled', VENUE2, `select status from availabilities where id = $1`, [delCall], (r) => r[0]?.status === 'cancelled');
await expectRows('…and the applicant is told', C, `select kind from notifications where kind = 'cancelled' and availability_id = $1`, [delCall], (r) => r.length === 1);
const [{ id: delCall2 }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, pay_amount) values ($1, current_date + 16, '20:00', 'fixed_rate', 80) returning id`, [venueId]));
const [{ id: dApp }] = await as(D, () => q(`select apply_to_call($1) as id`, [delCall2]));
await expectRows('an act deleting its account withdraws its open applications', D, `select prepare_account_deletion()`, [], () => true);
await expectRows('…so the venue sees it withdrawn', VENUE, `select status from applications where id = $1`, [dApp], (r) => r[0]?.status === 'withdrawn');
await expectError('signed-out visitors cannot run it', 'anon', `select prepare_account_deletion()`, [], 'permission denied');
void cApp;

console.log('\nSecurity scan fixes (scan of 7 Dec)');
const NOTE = `select venue_load_in_notes($1) as n`;
await expectError('visitors cannot read load-in notes', 'anon', `select load_in_notes from venue_profiles`, [], 'permission denied');
await expectError('signed-in users cannot read the column either', VENUE2, `select load_in_notes from venue_profiles`, [], 'permission denied');
await expectRows('visitors still read the rest of a venue', 'anon', `select name, city from venue_profiles where id = $1`, [venueId], (r) => r.length === 1);
await expectRows('the venue reads its own note', VENUE, NOTE, [venueId], (r) => r[0].n === 'Side door, rue Lacuée');
await expectRows('an act confirmed on one of its Calls reads it', A, NOTE, [venueId], (r) => r[0].n === 'Side door, rue Lacuée');
await expectRows('another venue gets nothing', VENUE2, NOTE, [venueId], (r) => r[0].n === null);
await expectError('visitors cannot ask for it', 'anon', NOTE, [venueId], 'permission denied');

const E = id(8);
await q(`insert into auth.users (id, raw_user_meta_data) values ($1, '{"role":"artist"}')`, [E]);
const [{ id: artE }] = await as(E, () => q(`insert into artist_profiles (user_id, name) values ($1, 'Écume') returning id`, [E]));
await as(E, () => q(`insert into storage.objects (bucket_id, name) values ('riders', $1)`, [`${artE}/rider.pdf`]));
const proposeCalls = [];
for (const day of [60, 61, 62, 63]) {
  const [{ id: c }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type) values ($1, current_date + ${day}, '20:00', 'other') returning id`, [venueId]));
  proposeCalls.push(c);
}
const propose = (c) => q(`insert into applications (availability_id, artist_id, status, initiated_by, venue_confirmed) values ($1, $2, 'retained', 'venue', true) returning id`, [c, artE]);
const [{ id: eApp }] = await propose(proposeCalls[0]);
const riderOfE = [`select name from storage.objects where bucket_id = 'riders' and name like $1`, [`${artE}/%`]];
await expectRows('a venue that only proposed a Call cannot read the act\'s rider', VENUE, ...riderOfE, (r) => r.length === 0);
await q(`update applications set artist_confirmed = true where id = $1`, [eApp]);
await expectRows('…it can once the act says yes', VENUE, ...riderOfE, (r) => r.length === 1);
await propose(proposeCalls[1]);
await propose(proposeCalls[2]);
try { await propose(proposeCalls[3]); fail('a 4th proposal to the same act in a day is refused', 'no error'); }
catch (e) {
  if (e.message.includes('too_many_proposals')) ok('a 4th proposal to the same act in a day is refused');
  else fail('a 4th proposal to the same act in a day is refused', e.message);
}
await as(VENUE, () => q(`update availabilities set status = 'cancelled' where id = $1`, [proposeCalls[1]]));
await expectRows('an act only proposed a Call is not told it was cancelled', E, `select id from notifications where kind = 'cancelled'`, [], (r) => r.length === 0);
await as(VENUE, () => q(`update availabilities set status = 'cancelled' where id = $1`, [proposeCalls[0]]));
await expectRows('…but is once it said yes', E, `select id from notifications where kind = 'cancelled'`, [], (r) => r.length === 1);

const [{ id: bare }] = await as(A, () => q(`insert into past_gigs (artist_id, venue_name, town, played_on) values ($1, 'Le Pop-Up', 'Paris', '2024-06-01') returning id`, [art[A]]));
await expectRows('A renames itself', A, `update artist_profiles set name = 'The Low End Trio' where user_id = $1 returning name`, [A], (r) => r.length === 1);
await expectRows('…so its checked gig goes back to be checked', A, `select status, checked_at from my_past_gigs() where id = $1`, [withLink.id], (r) => r[0]?.status === 'to_check' && r[0]?.checked_at === null);
await expectRows('…and gigs without proof stay as they were', A, `select status from past_gigs where id = $1`, [bare], (r) => r[0]?.status === 'waiting_for_proof');
await expectError('a proof path with encoded dots is refused', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_path) values ($1, 'X', 'Paris', '2024-01-01', $2)`, [art[A], `${art[A]}/%2e%2e/${art[B]}/poster.jpg`], 'past_gigs_proof_path_check');
await expectError('a proof path in a subfolder is refused', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_path) values ($1, 'X', 'Paris', '2024-01-01', $2)`, [art[A], `${art[A]}/sub/poster.jpg`], 'past_gigs_proof_path_check');
await expectRows('a proof path as the app writes it is fine', A, `insert into past_gigs (artist_id, venue_name, town, played_on, proof_path) values ($1, 'X', 'Paris', '2024-01-01', $2) returning id`, [art[A], `${art[A]}/0b6c2b9e-6a0f-4a52-9a43-1c1f0b0f8d1e-my-poster.jpg`], (r) => r.length === 1);

await q(`update past_gigs set status = 'valid', checked_by = 'claude-test', checked_at = now(), check_reason = 'ok' where id = $1`, [withLink.id]);
await expectError('others cannot read a valid gig\'s proof link', VENUE, `select proof_url from past_gigs where id = $1`, [withLink.id], 'permission denied');
await expectError('…nor who checked it', B, `select checked_by from past_gigs where id = $1`, [withLink.id], 'permission denied');
await expectRows('…but still see the gig itself', VENUE, `select venue_name, status from past_gigs where id = $1`, [withLink.id], (r) => r[0]?.status === 'valid');
await expectRows('the act reads its own gigs in full', A, `select proof_url, check_reason from my_past_gigs() where id = $1`, [withLink.id], (r) => r[0]?.proof_url === 'https://www.instagram.com/p/abc');
await expectRows('my_past_gigs() gives another user none of A\'s', B, `select id from my_past_gigs() where artist_id = $1`, [art[A]], (r) => r.length === 0);
await expectError('visitors cannot call my_past_gigs()', 'anon', `select * from my_past_gigs()`, [], 'permission denied');

const [{ id: chatCall }] = await as(VENUE, () => q(`select id from availabilities where id = $1`, [call3]));
await expectError('a message cannot be backdated', A, `insert into gig_chat_messages (availability_id, sender_user_id, sender_artist_id, body, created_at) values ($1, $2, $3, 'hi', '2020-01-01')`, [chatCall, A, art[A]], 'permission denied');
await expectRows('…written normally it gets the time it was sent', A, `insert into gig_chat_messages (availability_id, sender_user_id, sender_artist_id, body) values ($1, $2, $3, 'hi') returning created_at > now() - interval '1 minute' as fresh`, [chatCall, A, art[A]], (r) => r[0]?.fresh === true);
const [{ id: a3app }] = await q(`select id from applications where availability_id = $1 and artist_id = $2`, [call3, art[A]]);
await expectError('a private message cannot be backdated', VENUE, `insert into messages (application_id, sender, sender_user_id, body, created_at) values ($1, 'venue', $2, 'hi', '2020-01-01')`, [a3app, VENUE], 'permission denied');

const [{ id: loopCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type) values ($1, current_date + 70, '20:00', 'other') returning id`, [venueId]));
const [{ id: loopApp }] = await as(E, () => q(`select apply_to_call($1) as id`, [loopCall]));
for (let i = 0; i < 5; i++) {
  await as(E, () => q(`select withdraw_application($1)`, [loopApp]));
  await as(E, () => q(`select apply_to_call($1)`, [loopCall]));
}
await expectRows('applying and withdrawing in a loop tells the venue twice a day at most', VENUE, `select kind, count(*)::int as n from notifications where application_id = $1 group by kind order by kind`, [loopApp], (r) => r.length === 2 && r.every((k) => k.n === 2));

console.log('\nUndo in Applicants (12 Dec)');
{
  const [{ id: undoCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, desired_artist_count) values ($1, current_date + 80, '20:00', 'other', 2) returning id`, [venueId]));
  const [{ id: bApp }] = await as(B, () => q(`select apply_to_call($1) as id`, [undoCall]));
  const notices = (kind) => [`select id from notifications where application_id = $1 and kind = $2`, [bApp, kind]];
  await as(VENUE, () => q(`select shortlist_application($1)`, [bApp]));
  await expectRows('shortlisting tells B', B, ...notices('shortlisted'), (r) => r.length === 1);
  await expectError('an act cannot undo a shortlist', B, `select undo_shortlist($1)`, [bApp], 'not_your_call');
  await expectError('another venue cannot either', VENUE2, `select undo_shortlist($1)`, [bApp], 'not_your_call');
  await expectRows('the venue undoes the shortlist → pending', VENUE, `select undo_shortlist($1)`, [bApp], () => true);
  await expectRows('…and B no longer has the unread notice', B, ...notices('shortlisted'), (r) => r.length === 0);
  await expectRows('…and is still pending', B, `select status from applications where id = $1`, [bApp], (r) => r[0].status === 'pending');
  await expectError('undoing a shortlist that is not one is refused', VENUE, `select undo_shortlist($1)`, [bApp], 'cannot_undo');

  await as(VENUE, () => q(`select shortlist_application($1)`, [bApp]));
  await q(`update notifications set read_at = now() where application_id = $1`, [bApp]);
  await expectRows('the venue offers B the slot (Confirm)', VENUE, `select confirm_application($1) as s`, [bApp], (r) => r[0].s === 'retained');
  await expectError('a shortlist with an offer cannot be undone as a shortlist', VENUE, `select undo_shortlist($1)`, [bApp], 'cannot_undo');
  await expectError('an act cannot withdraw the venue\'s offer', B, `select withdraw_offer($1)`, [bApp], 'not_your_call');
  await expectRows('the venue takes its offer back', VENUE, `select withdraw_offer($1)`, [bApp], () => true);
  await expectRows('…B is shortlisted, nobody confirmed', VENUE, `select status, venue_confirmed, artist_confirmed from applications where id = $1`, [bApp], (r) => r[0].status === 'retained' && !r[0].venue_confirmed && !r[0].artist_confirmed);
  await expectRows('…a read notice stays', B, ...notices('shortlisted'), (r) => r.length === 1);

  await expectRows('Not selected on a shortlisted act', VENUE, `select decline_application($1)`, [bApp], () => true);
  await expectRows('…tells B', B, ...notices('not_selected'), (r) => r.length === 1);
  await expectRows('Undo puts B back on the shortlist', VENUE, `select undo_decline($1, true)`, [bApp], () => true);
  await expectRows('…shortlisted, without a second "shortlisted" notice', B, `select (select status from applications where id = $1) as status, (select count(*)::int from notifications where application_id = $1 and kind = 'shortlisted') as n`, [bApp], (r) => r[0].status === 'retained' && r[0].n === 1);
  await expectRows('…and the "not selected" notice is taken back', B, ...notices('not_selected'), (r) => r.length === 0);

  await as(B, () => q(`select confirm_application($1)`, [bApp]));
  await expectError('once the act said yes, the venue cannot undo the shortlist', VENUE, `select undo_shortlist($1)`, [bApp], 'cannot_undo');
  await as(VENUE, () => q(`select confirm_application($1)`, [bApp]));
  await expectError('…nor take back an offer once the act is on the bill', VENUE, `select withdraw_offer($1)`, [bApp], 'cannot_undo');
  await expectError('visitors cannot call the Undo functions', 'anon', `select undo_shortlist($1)`, [bApp], 'permission denied');
  await expectError('nobody calls take_back_notice directly', VENUE, `select take_back_notice($1, 'shortlisted')`, [bApp], 'permission denied');
}

console.log('\nConcert times and order (15 Dec)');
{
  await expectRows('the venue shares the running order', VENUE, `select share_running_order($1) as at`, [call], (r) => !!r[0].at);
  await expectRows('…and the act on the bill sees it was shared', A, `select running_order_shared_at from bookings where availability_id = $1`, [call], (r) => !!r[0]?.running_order_shared_at);
  await expectError('an act cannot share it', A, `select share_running_order($1)`, [call], 'not_your_call');
  await expectError('another venue cannot either', VENUE2, `select share_running_order($1)`, [call], 'not_your_call');
  await expectError('visitors cannot call it', 'anon', `select share_running_order($1)`, [call], 'permission denied');
  await expectRows('the venue gives an act its own set length', VENUE, `update booking_artists ba set set_length_minutes = 60 from bookings b where b.id = ba.booking_id and b.availability_id = $1 returning ba.id`, [call], (r) => r.length >= 1);
  await expectRows('…an act cannot change it', A, `update booking_artists ba set set_length_minutes = 90 from bookings b where b.id = ba.booking_id and b.availability_id = $1 returning ba.id`, [call], (r) => r.length === 0);
  await expectRows('a Call says headliner and openers', VENUE, `update availabilities set set_format = 'roles', headliner_set_length_minutes = 60 where id = $1 returning set_format`, [call], (r) => r[0].set_format === 'roles');
  await expectRows('visitors may read the format', VENUE, `select has_column_privilege('anon', 'availabilities', 'set_format', 'select') and has_column_privilege('anon', 'availabilities', 'headliner_set_length_minutes', 'select') as ok`, [], (r) => r[0].ok === true);
  await expectRows('the venue keeps its usual times', VENUE, `update venue_profiles set usual_times = '{"doors":"20:00","setLength":"40"}' where user_id = $1 returning id`, [VENUE], (r) => r.length === 1);
  await expectRows('…and reads them back', VENUE, `select my_usual_times() as t`, [], (r) => r[0].t?.doors === '20:00');
  await expectError('nobody else reads them from the table', A, `select usual_times from venue_profiles`, [], 'permission denied');
  await expectRows('…and my_usual_times() gives an act none', A, `select my_usual_times() as t`, [], (r) => r[0].t === null);

  // Posters (15 Dec 2026): acts add them by default; the venue's two switches.
  await expectError('an act not on the bill cannot add the poster', D, ...put('posters', `${call}/by-d.jpg`), 'row-level security');
  await expectRows('A, on the bill, uploads a poster while there is none', A, ...put('posters', `${call}/by-a.jpg`), (r) => r.length === 1);
  await expectError('…an act not on the bill cannot record it', D, `select add_call_poster($1, $2)`, [call, `${call}/by-a.jpg`], 'not_on_the_bill');
  await expectError('…A cannot record a file that is not there', A, `select add_call_poster($1, $2)`, [call, `${call}/nothing.jpg`], 'bad_poster');
  await expectError('…nor one in another Date\'s folder', A, `select add_call_poster($1, $2)`, [call, `${call3}/poster.jpg`], 'bad_poster');
  await expectRows('A records it on the Date', A, `select add_call_poster($1, $2)`, [call, `${call}/by-a.jpg`], () => true);
  await expectRows('…the venue sees it, and who added it', VENUE, `select poster_path, poster_added_by from availabilities where id = $1`, [call], (r) => r[0].poster_path === `${call}/by-a.jpg` && r[0].poster_added_by === art[A]);
  await expectRows('another act on the bill replaces a poster an act added', B, ...put('posters', `${call}/by-b.jpg`), (r) => r.length === 1);
  await expectRows('…and records it', B, `select add_call_poster($1, $2)`, [call, `${call}/by-b.jpg`], () => true);
  await expectRows('…an act not on the bill cannot delete it', D, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/by-b.jpg`], (r) => r.length === 0);
  await expectRows('…nor any other poster file of the Date', A, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/by-a.jpg`], (r) => r.length === 0);
  await expectRows('the venue posts its own poster', VENUE, `update availabilities set poster_path = $2, poster_added_by = null where id = $1 returning id`, [call, `${call}/by-b.jpg`], (r) => r.length === 1);
  await expectError('…an act cannot upload over the venue\'s poster', A, ...put('posters', `${call}/over.jpg`), 'row-level security');
  await expectError('…nor record one over it', A, `select add_call_poster($1, $2)`, [call, `${call}/by-a.jpg`], 'venue_poster');
  await expectRows('the venue turns on one poster per act', VENUE, `update availabilities set poster_per_act = true where id = $1 returning id`, [call], (r) => r.length === 1);
  await expectRows('…the venue gives A its own poster', VENUE, `update booking_artists ba set poster_path = $2 from bookings b where b.id = ba.booking_id and b.availability_id = $1 and ba.artist_id = $3 returning ba.id`, [call, `${call}/a-own.jpg`, art[A]], (r) => r.length === 1);
  await expectRows('…A cannot write the column itself', A, `update booking_artists ba set poster_path = null from bookings b where b.id = ba.booking_id and b.availability_id = $1 returning ba.id`, [call], (r) => r.length === 0);
  await expectRows('…A uploads its own, replacing the venue\'s', A, ...put('posters', `${call}/a-mine.jpg`), (r) => r.length === 1);
  await expectRows('…and records it', A, `select add_call_poster($1, $2)`, [call, `${call}/a-mine.jpg`], () => true);
  await expectRows('…only A\'s own poster changed', VENUE, `select ba.artist_id, ba.poster_path from booking_artists ba join bookings b on b.id = ba.booking_id where b.availability_id = $1`, [call], (r) => r.find((x) => x.artist_id === art[A])?.poster_path === `${call}/a-mine.jpg` && r.filter((x) => x.poster_path === `${call}/a-mine.jpg`).length === 1);
  await expectRows('…the night\'s poster is untouched', VENUE, `select poster_path from availabilities where id = $1`, [call], (r) => r[0].poster_path === `${call}/by-b.jpg`);
  await expectRows('the venue turns on « only the venue adds posters »', VENUE, `update availabilities set posters_venue_only = true where id = $1 returning id`, [call], (r) => r.length === 1);
  await expectError('…an act can no longer upload', A, ...put('posters', `${call}/again.jpg`), 'row-level security');
  await expectError('…nor record one', A, `select add_call_poster($1, $2)`, [call, `${call}/a-mine.jpg`], 'venue_only');
  await expectRows('…another venue cannot turn it off', VENUE2, `update availabilities set posters_venue_only = false where id = $1 returning id`, [call], (r) => r.length === 0);
  await expectRows('…an act cannot turn it off', A, `update availabilities set posters_venue_only = false where id = $1 returning id`, [call], (r) => r.length === 0);
  await expectRows('back to the defaults', VENUE, `update availabilities set posters_venue_only = false, poster_per_act = false where id = $1 returning id`, [call], (r) => r.length === 1);
  // Removing a poster (15 Dec 2026): whoever may add it may remove it, without replacing it.
  await expectError('an act cannot upload while the venue\'s poster is there', A, ...put('posters', `${call}/oops.jpg`), 'row-level security');
  await expectRows('the venue removes its own poster', VENUE, `update availabilities set poster_path = null where id = $1 returning id`, [call], (r) => r.length === 1);
  await expectRows('…A uploads one by mistake', A, ...put('posters', `${call}/oops.jpg`), (r) => r.length === 1);
  await expectRows('…and records it', A, `select add_call_poster($1, $2)`, [call, `${call}/oops.jpg`], () => true);
  await expectRows('an act not on the bill cannot delete it', D, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/oops.jpg`], (r) => r.length === 0);
  await expectError('…nor clear it', D, `select remove_call_poster($1)`, [call], 'not_on_the_bill');
  await expectRows('B, on the bill, deletes the file', B, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/oops.jpg`], (r) => r.length === 1);
  await expectRows('…and clears it from the Date', B, `select remove_call_poster($1)`, [call], () => true);
  await expectRows('…the Date has no poster', VENUE, `select poster_path, poster_added_by from availabilities where id = $1`, [call], (r) => r[0].poster_path === null && r[0].poster_added_by === null);
  await expectError('…nothing left to clear', A, `select remove_call_poster($1)`, [call], 'no_poster');
  await expectRows('the venue posts a poster', VENUE, `update availabilities set poster_path = $2 where id = $1 returning id`, [call, `${call}/by-b.jpg`], (r) => r.length === 1);
  await expectRows('…an act cannot delete the venue\'s file', A, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/by-b.jpg`], (r) => r.length === 0);
  await expectError('…nor clear it', A, `select remove_call_poster($1)`, [call], 'venue_poster');
  await expectRows('one poster per act again', VENUE, `update availabilities set poster_per_act = true where id = $1 returning id`, [call], (r) => r.length === 1);
  await expectRows('…B cannot delete A\'s own poster', B, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/a-mine.jpg`], (r) => r.length === 0);
  await expectRows('…A deletes its own', A, `delete from storage.objects where bucket_id = 'posters' and name = $1 returning name`, [`${call}/a-mine.jpg`], (r) => r.length === 1);
  await expectRows('…and clears it', A, `select remove_call_poster($1)`, [call], () => true);
  await expectRows('…A has no poster, the night\'s is untouched', VENUE, `select (select ba.poster_path from booking_artists ba join bookings b on b.id = ba.booking_id where b.availability_id = $1 and ba.artist_id = $2) as mine, (select poster_path from availabilities where id = $1) as night`, [call, art[A]], (r) => r[0].mine === null && r[0].night === `${call}/by-b.jpg`);
  await expectRows('…with « only the venue », an act cannot delete', VENUE, `update availabilities set posters_venue_only = true, poster_per_act = false where id = $1 returning id`, [call], (r) => r.length === 1);
  await expectError('…nor clear', A, `select remove_call_poster($1)`, [call], 'venue_only');
  await expectRows('back to the defaults', VENUE, `update availabilities set posters_venue_only = false, poster_per_act = false where id = $1 returning id`, [call], (r) => r.length === 1);
}

console.log('\nMessaging screens on real data (sprint 5)');
{
  // What the venue's Messages tab and the act's Inbox rely on, beyond the rules above.
  const [{ id: msgCall }] = await as(VENUE, () => q(`insert into availabilities (venue_id, date, doors_time, pay_type, desired_artist_count) values ($1, current_date + 90, '20:00', 'other', 2) returning id`, [venueId]));
  const [{ id: aApp }] = await as(A, () => q(`select apply_to_call($1) as id`, [msgCall]));
  const [{ id: bApp }] = await as(B, () => q(`select apply_to_call($1) as id`, [msgCall]));
  await expectError('a sender cannot mark their own message read as they send it', VENUE, `insert into messages (application_id, sender, sender_user_id, body, read_at) values ($1, 'venue', $2, 'hi', now())`, [aApp, VENUE], 'permission denied');
  await expectRows('the venue writes first to an applicant', VENUE, ...msg(aApp, 'venue', VENUE), (r) => r.length === 1);
  await expectError('nobody edits a message to mark it read (only mark_thread_read does)', A, `update messages set read_at = now() where application_id = $1`, [aApp], 'permission denied');
  await expectRows('the act reads its thread: the venue\'s message is still unread', A, `select read_at from messages where application_id = $1`, [aApp], (r) => r.length === 1 && r[0].read_at === null);
  await expectRows('opening it marks it read ("Seen" for the venue)', A, `select mark_thread_read($1)`, [aApp], () => true);
  await expectRows('…the venue sees it read', VENUE, `select read_at is not null as seen from messages where application_id = $1`, [aApp], (r) => r[0].seen === true);
  await expectError('another act cannot mark A\'s thread read', B, `select mark_thread_read($1)`, [aApp], 'not_your_application');

  await as(VENUE, () => q(`select decline_application($1)`, [bApp]));
  await expectRows('the venue can still write to an act it didn\'t select', VENUE, ...msg(bApp, 'venue', VENUE), (r) => r.length === 1);
  await expectError('…but that act cannot write back (its conversation is closed)', B, ...msg(bApp, 'artist', B), 'row-level security');

  // The group chat follows the bill: an act that drops out leaves it.
  await as(VENUE, () => q(`select shortlist_application($1)`, [aApp]));
  await as(A, () => q(`select confirm_application($1)`, [aApp]));
  await as(VENUE, () => q(`select confirm_application($1)`, [aApp]));
  await expectRows('the venue opens the night\'s group chat', VENUE, `insert into gig_chat_messages (availability_id, sender_user_id, body) values ($1, $2, 'Load-in at 18:00') returning id`, [msgCall, VENUE], (r) => r.length === 1);
  await expectRows('A, on the bill, reads it', A, `select id from gig_chat_messages where availability_id = $1`, [msgCall], (r) => r.length === 1);
  await expectRows('…and sees who else is on the bill (the chat\'s header)', A, `select ba.artist_id from bookings b join booking_artists ba on ba.booking_id = b.id where b.availability_id = $1`, [msgCall], (r) => r.length === 1);
  await as(A, () => q(`select drop_out_of_gig($1, 'illness', 'Sorry, we have to cancel.')`, [aApp]));
  await expectRows('after dropping out, A no longer sees the group chat', A, `select id from gig_chat_messages where availability_id = $1`, [msgCall], (r) => r.length === 0);
  await expectError('…nor writes in it', A, `insert into gig_chat_messages (availability_id, sender_user_id, sender_artist_id, body) values ($1, $2, $3, 'hi')`, [msgCall, A, art[A]], 'row-level security');
  await expectRows('…but keeps its private thread with the venue', A, ...msg(aApp, 'artist', A), (r) => r.length === 1);
  await expectError('a group message only sets what it says (no id or time from the sender)', VENUE, `insert into gig_chat_messages (id, availability_id, sender_user_id, body) values (gen_random_uuid(), $1, $2, 'hi')`, [msgCall, VENUE], 'permission denied');
}

// --- Profile writes: only the app's columns, bounded, in the profile's own folder (18 Dec 2026) ---
{
  console.log('\nProfile column grants and limits');
  const own = (id, n) => `array[${Array.from({ length: n }, (_, i) => `'${id}/p${i}.jpg'`).join(',')}]`;
  const otherArt = art[B];
  const VENUE3 = id(30);
  await q(`insert into auth.users (id, raw_user_meta_data) values ($1, '{"role":"venue"}')`, [VENUE3]);

  await expectRows('the venue saves photos in its own folder', VENUE, `update venue_profiles set photos = ${own(venueId, 2)} where id = $1 returning id`, [venueId], (r) => r.length === 1);
  await expectError('…not in another venue\'s folder', VENUE, `update venue_profiles set photos = array[$2 || '/stage.jpg'] where id = $1`, [venueId, venue2Id], 'venue_photos_own_folder');
  await expectError('…not with ".." in a path', VENUE, `update venue_profiles set photos = array[$1 || '/../x.jpg'] where id = $1`, [venueId], 'venue_photos_own_folder');
  await expectError('…and at most 20 of them', VENUE, `update venue_profiles set photos = ${own(venueId, 21)} where id = $1`, [venueId], 'venue_photos_limit');
  await expectError('the venue cannot backdate its profile', VENUE, `update venue_profiles set created_at = now() - interval '1 year' where id = $1`, [venueId], 'permission denied');
  await expectError('…nor hand it to another account', VENUE, `update venue_profiles set user_id = $2 where id = $1`, [venueId, VENUE2], 'permission denied');
  await expectError('a venue profile cannot be created with its own id', VENUE3, `insert into venue_profiles (id, user_id, name) values (gen_random_uuid(), $1, 'X')`, [VENUE3], 'permission denied');
  await expectError('a venue cannot store 21 links', VENUE, `update venue_profiles set social_links = (select jsonb_agg(jsonb_build_object('platform','web','url','https://x.fr')) from generate_series(1,21)) where id = $1`, [venueId], 'venue_social_links_limit');

  await expectRows('the act points at its own rider', A, `update artist_profiles set technical_rider_path = id::text || '/rider.pdf' where user_id = $1 returning id`, [A], (r) => r.length === 1);
  await expectError('…not at another act\'s rider', A, `update artist_profiles set technical_rider_path = $2 || '/rider.pdf' where user_id = $1`, [A, otherArt], 'artist_rider_own_folder');
  await expectError('the act cannot store photos in another act\'s folder', A, `update artist_profiles set photos = array[$2 || '/me.jpg'] where user_id = $1`, [A, otherArt], 'artist_photos_own_folder');
  await expectError('the act cannot store 21 music links', A, `update artist_profiles set music_embeds = (select jsonb_agg(jsonb_build_object('provider','youtube','url','https://youtu.be/x')) from generate_series(1,21)) where user_id = $1`, [A], 'artist_music_limit');
  await expectError('the act cannot backdate its profile', A, `update artist_profiles set created_at = now() - interval '1 year' where user_id = $1`, [A], 'permission denied');
  // The editors save contacts and members with ids sent by the browser (upsert on id): another
  // profile's id must not let a venue or an act take that row over.
  const [{ id: sam }] = await as(VENUE, () => q(`insert into venue_contacts (venue_id, name) values ($1, 'Sam') returning id`, [venueId]));
  await expectError('a venue cannot take over another venue\'s contact by its id', VENUE2, `insert into venue_contacts (id, venue_id, name) values ($1, $2, 'Hijack') on conflict (id) do update set name = excluded.name, venue_id = excluded.venue_id`, [sam, venue2Id], 'row-level security');
  await expectRows('…the contact is unchanged', VENUE, `select name, venue_id from venue_contacts where id = $1`, [sam], (r) => r[0]?.name === 'Sam' && r[0]?.venue_id === venueId);
  const [{ id: member }] = await q(`select id from artist_members where artist_id = $1 limit 1`, [art[A]]);
  await expectError('an act cannot take over another act\'s member by its id', B, `insert into artist_members (id, artist_id, name, instruments, position) values ($1, $2, 'Hijack', array['bass'], 0) on conflict (id) do update set name = excluded.name, artist_id = excluded.artist_id`, [member, art[B]], 'row-level security');
  await expectRows('…the member is unchanged', A, `select artist_id from artist_members where id = $1`, [member], (r) => r[0]?.artist_id === art[A]);

  await expectRows('the act still edits its name, bio and links', A, `update artist_profiles set name = 'The Low End Trio', bio = 'Trio', social_links = '[]' where user_id = $1 returning id`, [A], (r) => r.length === 1);
}

console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
