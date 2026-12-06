#!/usr/bin/env node
// Builds design-system/build/globals.css from the DTCG token files.
// No dependencies: run with `node design-system/scripts/build-tokens.mjs`.
//
// 1. Reads tokens/reference/*.json (options) and tokens/semantic/dark.json (decisions).
// 2. Resolves every {alias} to its final value.
// 3. Writes CSS variables: Showtime's semantic tokens, plus the variable names shadcn/ui
//    components read (--background, --primary, ...), mapped onto the semantic tokens.
// 4. Checks WCAG AA contrast for the text/background pairs listed below and exits
//    with an error if one fails, so a regression cannot be built silently.
//
// When the Next.js app exists (Phase 0), point OUT at app/globals.css or import the
// generated file from it. Nobody edits the generated CSS by hand.

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "build", "globals.css");

// ---------- load and flatten ----------
const isToken = (n) => n && typeof n === "object" && "$value" in n;

function flatten(node, path = [], out = {}) {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    const p = [...path, key];
    if (isToken(child)) out[p.join(".")] = child;
    else if (child && typeof child === "object") flatten(child, p, out);
  }
  return out;
}

const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
const refDir = join(ROOT, "tokens", "reference");
const reference = {};
for (const f of readdirSync(refDir).filter((f) => f.endsWith(".json"))) {
  Object.assign(reference, flatten(readJson(join(refDir, f))));
}
const semantic = flatten(readJson(join(ROOT, "tokens", "semantic", "dark.json")));
const all = { ...reference, ...semantic };

// ---------- resolve aliases ----------
function resolve(name, seen = []) {
  if (seen.includes(name)) throw new Error(`Alias loop: ${[...seen, name].join(" -> ")}`);
  const token = all[name];
  if (!token) throw new Error(`Unknown token: ${name}${seen.length ? ` (from ${seen.at(-1)})` : ""}`);
  const v = token.$value;
  const m = typeof v === "string" && v.match(/^\{(.+)\}$/);
  return m ? resolve(m[1], [...seen, name]) : v;
}

function toCss(value) {
  if (Array.isArray(value)) return value.map((f) => (f.includes(" ") ? `"${f}"` : f)).join(", ");
  if (value && typeof value === "object" && "unit" in value) return `${value.value}${value.unit}`;
  return String(value);
}

// Showtime variables are prefixed --st- so they never collide with Tailwind's own
// --color-* theme names (a collision would make @theme point a variable at itself).
const cssName = (name) => "--st-" + name.replace(/\./g, "-");

// Semantic tokens must alias reference tokens (layer rule from the playbook, Step 3).
for (const [name, token] of Object.entries(semantic)) {
  if (!/^\{.+\}$/.test(String(token.$value))) {
    throw new Error(`Semantic token ${name} holds a raw value; it must alias a reference token.`);
  }
  if (!token.$description) throw new Error(`Semantic token ${name} has no $description.`);
}

// ---------- shadcn/ui variable mapping ----------
// Left: the name shadcn components read. Right: the Showtime semantic token behind it.
const shadcn = {
  background: "color.bg.page",
  foreground: "color.text.default",
  card: "color.bg.surface",
  "card-foreground": "color.text.default",
  popover: "color.bg.surface",
  "popover-foreground": "color.text.default",
  primary: "color.action.primary.default",
  "primary-foreground": "color.text.on-action",
  secondary: "color.bg.subtle",
  "secondary-foreground": "color.text.default",
  muted: "color.bg.subtle",
  "muted-foreground": "color.text.muted",
  accent: "color.bg.subtle",
  "accent-foreground": "color.text.default",
  border: "color.border.default",
  input: "color.border.default",
  ring: "color.focus.ring",
  destructive: "color.action.destructive.default",
  // shadcn's destructive Button writes white text on --destructive (2.6:1 on Showtime's red, fails AA).
  // Showtime's Button uses text-destructive-foreground instead (ADR 0008).
  "destructive-foreground": "color.text.on-action",
  radius: "radius.card",
};

// Showtime-only utilities (ADR 0008): what shadcn has no name for. Left: Tailwind theme variable.
const showtimeTheme = {
  "--color-primary-hover": "color.action.primary.hover",
  "--color-error": "color.text.error",
  "--color-success": "color.text.success",
  "--color-warning": "color.text.warning",
  "--color-disabled": "color.text.disabled",
  "--color-border-error": "color.border.error",
  "--color-overlay-hover": "color.overlay.hover",
  "--color-overlay-pressed": "color.overlay.pressed",
  // Controls and labels on a photo: bg-scrim, hover:bg-scrim-strong, text-on-scrim.
  "--color-scrim": "color.overlay.scrim",
  "--color-scrim-strong": "color.overlay.scrim-strong",
  "--color-on-scrim": "color.overlay.on-scrim",
  // Brand surfaces (website, posters): bg-brand-paper, text-brand-ink, ...
  "--color-brand-paper": "color.brand.paper",
  "--color-brand-paper-soft": "color.brand.paper-soft",
  "--color-brand-ink": "color.brand.ink",
};

// ---------- contrast check ----------
const pairs = [
  ["color.brand.ink", "color.brand.paper"],
  ["color.brand.ink", "color.brand.paper-soft"],
  ["color.brand.paper", "color.brand.ink"],
  ["color.brand.paper-soft", "color.brand.ink"],
  ["color.text.default", "color.bg.page"],
  ["color.text.default", "color.bg.surface"],
  ["color.text.default", "color.bg.subtle"],
  ["color.text.muted", "color.bg.page"],
  ["color.text.muted", "color.bg.surface"],
  ["color.text.muted", "color.bg.subtle"],
  ["color.text.on-action", "color.action.primary.default"],
  ["color.text.on-action", "color.action.primary.hover"],
  ["color.text.on-action", "color.action.destructive.default"],
  ...["error", "success", "warning"].flatMap((k) =>
    ["page", "surface", "subtle"].map((b) => [`color.text.${k}`, `color.bg.${b}`])),
  ...Object.keys(semantic)
    .filter((n) => n.startsWith("color.status."))
    .flatMap((n) => [[n, "color.bg.page"], [n, "color.bg.surface"]]),
];

function luminance(hex) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const failures = [];
const report = pairs.map(([fg, bg]) => {
  const ratio = contrast(resolve(fg), resolve(bg));
  if (ratio < 4.5) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
  return `  ${ratio.toFixed(2)}:1  ${fg} on ${bg}`;
});

// ---------- write ----------
const lines = [];
lines.push("/* GENERATED by design-system/scripts/build-tokens.mjs. Do not edit by hand. */");
lines.push("/* Source: design-system/tokens/. Dark mode only (ADR 0002). */", "");
lines.push(":root {");
lines.push("  /* Showtime semantic tokens */");
for (const name of Object.keys(semantic)) lines.push(`  ${cssName(name)}: ${toCss(resolve(name))};`);
lines.push("", "  /* shadcn/ui variables, mapped onto the semantic tokens */");
for (const [v, name] of Object.entries(shadcn)) lines.push(`  --${v}: var(${cssName(name)});`);
lines.push("}", "");
lines.push("/* Tailwind v4: expose the tokens as utilities (bg-background, text-status-availability-open, p-inset-md, text-body, ...) */");
lines.push("@theme inline {");
for (const v of Object.keys(shadcn).filter((v) => v !== "radius")) lines.push(`  --color-${v}: var(--${v});`);
for (const name of Object.keys(semantic).filter((n) => n.startsWith("color.status."))) {
  lines.push(`  --color-${name.slice("color.".length).replace(/\./g, "-")}: var(${cssName(name)});`);
}
for (const [v, name] of Object.entries(showtimeTheme)) lines.push(`  ${v}: var(${cssName(name)});`);
// Tailwind's default spacing unit is 4px, the same as space.N, so p-4 = space.4. Semantic spacing adds p-inset-md, gap-md, ...
for (const name of Object.keys(semantic).filter((n) => n.startsWith("space."))) {
  lines.push(`  --spacing-${name.split(".").slice(1).join("-").replace(/^gap-/, "")}: var(${cssName(name)});`);
}
// The gap names (xs..xl) shadow Tailwind's container sizes: without this, max-w-sm would be 8px
// and shadcn's Dialog (sm:max-w-lg) 32px wide. Tailwind reads --max-width-* before --spacing-*,
// so max-w-xs..xl get Tailwind's default widths back.
const containerWidths = { xs: "20rem", sm: "24rem", md: "28rem", lg: "32rem", xl: "36rem" };
for (const [size, width] of Object.entries(containerWidths)) lines.push(`  --max-width-${size}: ${width};`);
// Type roles (ADR 0009): font.size.title.sm -> text-title-sm, with its line height.
const lineHeightFor = (role) => (role === "body" ? "body" : role.startsWith("display") ? "display" : "title");
for (const name of Object.keys(semantic).filter((n) => n.startsWith("font.size."))) {
  const role = name.slice("font.size.".length).replace(/\./g, "-");
  lines.push(`  --text-${role}: var(${cssName(name)});`);
  lines.push(`  --text-${role}--line-height: var(${cssName("font.line-height." + lineHeightFor(role))});`);
}
for (const name of Object.keys(semantic).filter((n) => n.startsWith("font.weight."))) {
  lines.push(`  --font-weight-${name.split(".").at(-1)}: var(${cssName(name)});`);
}
lines.push("  --radius-control: var(--st-radius-control);");
lines.push("  --radius-card: var(--st-radius-card);");
// Items inside a control-sized container (menu items in a menu): 4px less than the control, so they nest.
lines.push("  --radius-sm: calc(var(--st-radius-control) - 4px);");
// shadcn's controls (Button, Input, menus) use rounded-md: map it onto radius.control.
lines.push("  --radius-md: var(--st-radius-control);");
lines.push("  --radius-lg: var(--radius);");
lines.push("  --font-sans: var(--st-font-family-sans);");
lines.push("  --font-mono: var(--st-font-family-mono);");
lines.push("}", "");

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, lines.join("\n"));

console.log(`Wrote ${OUT}`);
console.log(`${Object.keys(reference).length} reference tokens, ${Object.keys(semantic).length} semantic tokens`);
console.log("Contrast (WCAG AA needs 4.5:1):");
console.log(report.join("\n"));
if (failures.length) {
  console.error(`\nFAILED: ${failures.length} pair(s) below 4.5:1\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll pairs pass.");
