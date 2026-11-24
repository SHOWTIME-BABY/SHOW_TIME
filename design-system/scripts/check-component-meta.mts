// Checks every component's metadata (src/components/**/*.meta.ts) against the contract in
// src/components/meta.types.ts and Showtime's rules, then writes design-system/metadata/index.json,
// the short list coding agents read first.
//
//   node design-system/scripts/check-component-meta.mts           check + write the index
//   node design-system/scripts/check-component-meta.mts --check   check + fail if the index is stale (CI)
//
// No dependencies: Node 22+ runs this TypeScript file directly.

import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const INDEX = join(ROOT, "design-system/metadata/index.json");
const checkOnly = process.argv.includes("--check");

// The metadata is checked here, so it's read loosely rather than trusted to match ComponentMeta.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Meta = Record<string, any>;

/** Repo-relative files under `dir` whose path matches `pattern`. */
const filesUnder = (dir: string, pattern: RegExp) =>
  (readdirSync(join(ROOT, dir), { recursive: true }) as string[])
    .map((file) => `${dir}/${file}`)
    .filter((file) => pattern.test(file))
    .sort();
const errors: string[] = [];
const fail = (file: string, message: string) => errors.push(`${file}: ${message}`);

// ---------- Semantic utilities that exist (from the generated @theme blocks) ----------

const themeCss = ["design-system/build/globals.css", "src/app/globals.css"]
  .map((file) => readFileSync(join(ROOT, file), "utf8"))
  .join("\n");
const themeNames = (namespace: string) =>
  new Set(
    [...themeCss.matchAll(new RegExp(`--${namespace}-([a-z0-9-]+?)(?:--[a-z-]+)?:`, "g"))].map((match) => match[1]),
  );
const colors = themeNames("color");
const spacing = themeNames("spacing");
const textSizes = themeNames("text");
const fontWeights = themeNames("font-weight");
const radii = new Set([...themeNames("radius"), "full"]);
const fontFamilies = new Set(["sans", "mono"]);

const colorPrefixes = ["bg", "text", "border", "ring", "outline", "fill", "stroke"];
const spacingPrefixes = ["p", "px", "py", "pt", "pb", "pl", "pr", "m", "mx", "my", "mt", "mb", "gap", "gap-x", "gap-y"];

/** Returns why a utility isn't a semantic token, or null when it is. */
function checkUtility(utility: string): string | null {
  const bare = utility.split(":").at(-1)!.replace(/\/\d+$/, ""); // drop variants (hover:, data-[…]:) and opacity (/16)
  if (/^animate-(in|out)$/.test(bare)) return null; // tw-animate-css enter/exit; no motion tokens yet
  if (bare === "border-r" || bare === "border") return "a bare border width, not a colour token";

  const rounded = bare.match(/^rounded(?:-(.+))?$/);
  if (rounded) return rounded[1] && radii.has(rounded[1]) ? null : `unknown radius "${bare}"`;

  const font = bare.match(/^font-(.+)$/);
  if (font) return fontWeights.has(font[1]) || fontFamilies.has(font[1]) ? null : `unknown font token "${bare}"`;

  for (const prefix of [...spacingPrefixes].sort((a, b) => b.length - a.length)) {
    const value = bare.startsWith(prefix + "-") ? bare.slice(prefix.length + 1) : null;
    // Tailwind's numeric scale is the 4px reference spacing (p-4 = space.4), so it's allowed too.
    if (value !== null) return spacing.has(value) || /^\d+(\.5)?$/.test(value) ? null : `unknown spacing "${bare}"`;
  }

  for (const prefix of colorPrefixes) {
    if (!bare.startsWith(prefix + "-")) continue;
    const value = bare.slice(prefix.length + 1);
    if (colors.has(value)) return null;
    if (prefix === "text" && textSizes.has(value)) return null;
    return `"${bare}" is not a semantic colour${prefix === "text" ? " or type size" : ""} token`;
  }
  return `"${bare}" is not a recognised token utility`;
}

// ---------- Load every metadata file ----------

const metaFiles = filesUnder("src/components", /\.meta\.ts$/);
const metas: { file: string; meta: Meta }[] = [];
for (const file of metaFiles) {
  const loaded = await import(pathToFileURL(join(ROOT, file)).href);
  if (!loaded.default || typeof loaded.default !== "object") fail(file, "must `export default { … } satisfies ComponentMeta`");
  else metas.push({ file, meta: loaded.default });
}

const storyTitles = new Set(
  filesUnder("src/components", /\.stories\.tsx$/).flatMap((file) =>
    [...readFileSync(join(ROOT, file), "utf8").matchAll(/title:\s*"([^"]+)"/g)].map((match) => match[1]),
  ),
);

const nonEmpty = (value: unknown) => typeof value === "string" && value.trim().length > 0;
const names = new Set<string>();

for (const { file, meta } of metas) {
  for (const key of ["component", "props", "variants", "relationships", "tokens", "aiHints", "sources"]) {
    if (!(key in meta)) fail(file, `missing "${key}"`);
  }
  const { component = {}, variants = {}, relationships = {}, tokens = {}, aiHints = {}, sources = [] } = meta;

  // component
  if (names.has(component.name)) fail(file, `duplicate component name "${component.name}"`);
  names.add(component.name);
  if (!existsSync(join(ROOT, component.path ?? ""))) fail(file, `component.path "${component.path}" does not exist`);
  else {
    const source = readFileSync(join(ROOT, component.path), "utf8");
    for (const name of component.exports ?? []) {
      const exported =
        new RegExp(`export\\s+(?:async\\s+)?(?:function|const|type|class)\\s+${name}\\b`).test(source) ||
        new RegExp(`export\\s*(?:type\\s*)?\\{[^}]*\\b${name}\\b[^}]*\\}`).test(source);
      if (!exported) fail(file, `"${name}" is not exported from ${component.path}`);
    }
  }
  if (!component.exports?.length) fail(file, "component.exports is empty");
  if (component.story && !storyTitles.has(component.story)) fail(file, `no story titled "${component.story}"`);
  if (!nonEmpty(component.description)) fail(file, "component.description is empty");

  // variants: every axis value has a purpose; purposes and invalid combinations only name declared values
  const axes: Record<string, string[]> = variants.axes ?? {};
  for (const [axis, values] of Object.entries(axes)) {
    for (const value of values) {
      if (!nonEmpty(variants.purpose?.[`${axis}.${value}`])) fail(file, `variants.purpose["${axis}.${value}"] is missing`);
    }
  }
  for (const key of Object.keys(variants.purpose ?? {})) {
    const [axis, value] = key.split(".");
    if (!axes[axis]?.includes(value)) fail(file, `variants.purpose has "${key}", which is not a declared axis value`);
  }
  for (const combo of variants.invalidCombinations ?? []) {
    for (const [axis, value] of Object.entries(combo.axes as Record<string, string>)) {
      if (!axes[axis]?.includes(value)) fail(file, `invalidCombinations names undeclared "${axis}.${value}"`);
    }
    if (!nonEmpty(combo.reason)) fail(file, "an invalidCombination has no reason");
  }

  // relationships: accessibility is required
  for (const key of ["role", "keyboardSupport", "screenReader"]) {
    if (!nonEmpty(relationships[key])) fail(file, `relationships.${key} is empty`);
  }

  // tokens: semantic utilities only (ADR 0008)
  for (const [group, entries] of Object.entries(tokens as Record<string, Record<string, string>>)) {
    for (const [role, utility] of Object.entries(entries)) {
      const problem = checkUtility(utility);
      if (problem) fail(file, `tokens.${group}.${role}: ${problem}`);
    }
  }

  // aiHints
  if (!["high", "medium", "low"].includes(aiHints.priority)) fail(file, "aiHints.priority must be high, medium or low");
  if (!aiHints.keywords?.length) fail(file, "aiHints.keywords is empty");
  const antiPatterns = aiHints.usage?.antiPatterns ?? [];
  if (aiHints.priority === "high" && antiPatterns.length === 0) fail(file, "high-priority components need antiPatterns");
  for (const pattern of antiPatterns) {
    for (const key of ["scenario", "reason", "alternative"]) {
      if (!nonEmpty(pattern[key])) fail(file, `an antiPattern has no ${key}`);
    }
  }

  // sources: repo files must exist (the benchmark and Wonder live outside the repo)
  if (!sources.length) fail(file, "sources is empty: say where these rules were decided");
  for (const source of sources as string[]) {
    const path = source.split(/\s[(§]/)[0].trim();
    if (/^(design-system|docs|src|supabase)\//.test(path) && !existsSync(join(ROOT, path))) {
      fail(file, `source "${path}" does not exist`);
    }
  }
}

// ---------- Coverage: every design-system component ships with metadata ----------

const described = new Set(metas.map(({ meta }) => meta.component?.path));
const componentFiles = ["src/components/ui", "src/components/showtime"].flatMap((dir) =>
  filesUnder(dir, /\.tsx$/).filter((file) => !file.slice(dir.length + 1).includes("/")),
);
for (const file of componentFiles) {
  if (file.endsWith(".stories.tsx")) continue;
  if (!described.has(file)) fail(file, "has no .meta.ts (metadata ships with the component)");
}

// ---------- Index ----------

const index = metas
  .map(({ file, meta }) => ({
    name: meta.component.name,
    layer: meta.component.layer,
    category: meta.component.category,
    type: meta.component.type,
    priority: meta.aiHints.priority,
    description: meta.component.description,
    import: `@/${meta.component.path.replace(/^src\//, "").replace(/\.tsx?$/, "")}`,
    exports: meta.component.exports,
    meta: file,
    story: meta.component.story ?? null,
    keywords: meta.aiHints.keywords,
  }))
  .sort((a, b) => a.layer.localeCompare(b.layer) || a.name.localeCompare(b.name));

const json =
  JSON.stringify(
    {
      $description:
        "Generated by design-system/scripts/check-component-meta.mts. Scan this first, then read the `meta` file of each candidate.",
      components: index,
    },
    null,
    2,
  ) + "\n";

if (errors.length) {
  console.error(`✗ ${errors.length} metadata problem${errors.length > 1 ? "s" : ""}:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

const current = existsSync(INDEX) ? readFileSync(INDEX, "utf8") : "";
if (checkOnly) {
  if (current !== json) {
    console.error(`✗ ${relative(ROOT, INDEX)} is out of date: run npm run check:meta`);
    process.exit(1);
  }
} else if (current !== json) {
  mkdirSync(dirname(INDEX), { recursive: true });
  writeFileSync(INDEX, json);
}
console.log(`✓ ${metas.length} components, metadata valid${checkOnly ? "" : `, index at ${relative(ROOT, INDEX)}`}`);
