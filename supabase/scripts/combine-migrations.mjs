// Puts every migration in supabase/migrations into one file, in order, so a new
// Supabase project can be set up by pasting it once into the SQL editor.
// Usage: node supabase/scripts/combine-migrations.mjs
// Writes supabase/all-migrations.sql (git-ignored: it's a copy, the migrations are the source).
// Open it and copy from an editor. To copy from the terminal, use `LANG=en_US.UTF-8 pbcopy < …`:
// plain pbcopy breaks accented letters ("Boîte" becomes "Bo√Æte"), as on 3 Dec 2026.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../migrations/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
const out = new URL('../all-migrations.sql', import.meta.url).pathname;
const body = files.map((f) => `-- ===== ${f} =====\n${readFileSync(join(dir, f), 'utf8')}`).join('\n\n');
writeFileSync(out, `-- All ${files.length} Showtime migrations, oldest first. For a NEW, empty project only.\n\n${body}\n`);
console.log(`Wrote ${out} (${files.length} migrations)`);
