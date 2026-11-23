// Writes the website text edited in the "Showtime Website Text" sheet back
// into src/i18n/dictionaries/{fr,en}.json, and flags what needs a look.
//
// Usage: node scripts/apply-site-text.mjs <rows.json>
//   rows.json: [[key, french, english], ...] as read from the sheet
//   (column D "Key", B "Français", C "English").
//
// It only changes texts whose key already exists, never adds or removes keys,
// and prints every change plus warnings: a missing translation, a text much
// longer than before (can break buttons and the hero), a key it doesn't know.
import { readFileSync, writeFileSync } from "node:fs";

const [rowsPath] = process.argv.slice(2);
if (!rowsPath) {
  console.error("Usage: node scripts/apply-site-text.mjs <rows.json>");
  process.exit(1);
}
const dir = new URL("../src/i18n/dictionaries/", import.meta.url);
const dicts = { fr: JSON.parse(readFileSync(new URL("fr.json", dir), "utf8")), en: JSON.parse(readFileSync(new URL("en.json", dir), "utf8")) };
const rows = JSON.parse(readFileSync(rowsPath, "utf8"));

const get = (obj, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), obj);
const set = (obj, path, value) => {
  const last = path.pop();
  get(obj, path)[last] = value;
};

const changes = [];
const warnings = [];
for (const [key, fr, en] of rows) {
  if (!key) continue;
  const path = key.split(".");
  for (const [lang, text] of [["fr", fr], ["en", en]]) {
    const before = get(dicts[lang], path);
    if (typeof before !== "string") {
      warnings.push(`Unknown key, skipped: ${key}`);
      break;
    }
    const after = (text ?? "").toString().trim();
    if (!after) {
      warnings.push(`Missing ${lang.toUpperCase()} text, kept the old one: ${key}`);
      continue;
    }
    if (after === before) continue;
    if (after.length > before.length * 1.4 && after.length - before.length > 12) {
      warnings.push(`Much longer than before (${before.length} → ${after.length} characters), check the layout: ${key} (${lang})`);
    }
    set(dicts[lang], [...path], after);
    changes.push({ key, lang, before, after });
  }
}

for (const lang of ["fr", "en"]) writeFileSync(new URL(`${lang}.json`, dir), JSON.stringify(dicts[lang], null, 2) + "\n");
for (const c of changes) console.log(`${c.key} (${c.lang})\n  - ${c.before}\n  + ${c.after}`);
console.log(`\n${changes.length} change(s)`);
for (const w of warnings) console.log(`WARNING ${w}`);
