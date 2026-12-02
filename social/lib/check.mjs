// The voice rules, checked on every post before it's rendered.
// Source: design-system/brand/VOICE.md, GUIDELINES.md, docs/social-strategy.md §5.
// Errors must be fixed; warnings are for Mía to judge.
import { PARTNERS, PHOTOS, CAPTION_LIMITS, MAX_HASHTAGS, TAGLINE } from "./brand.mjs";
import { TEMPLATES } from "./templates.mjs";

// Whole words, accents included (\b doesn't see é as a letter).
const w = (alt, flags = "iu") => new RegExp(`(?<![\\p{L}\\d])(?:${alt})(?![\\p{L}\\d])`, flags);

const WORD_RULES = [
  // [regex, message, level]
  [w("acts?"), "Say “artist” (artiste, groupe), never “act”.", "error"],
  [w("users?|utilisateur(?:rice)?s?|utilisateur·ices?"), "Never “users”: artists, venues, bookers.", "error"],
  [w("revolutionar\\p{L}*|game[- ]?chang\\p{L}*|passionate|amazing|incredible|awesome|unmissable|epic"), "Hype word (VOICE.md, Never say).", "error"],
  [w("révolution\\p{L}*|incroyables?|génia\\p{L}*|passionn\\p{L}*|exceptionnel\\p{L}*|immanquables?|ouf"), "Mot hype (VOICE.md).", "error"],
  [w("top[- ]rated|best (?:bands?|artists?)|rating|ratings|ranked|\\d\\s?/\\s?10"), "Rating language: Showtime never grades music.", "error"],
  [w("meilleur(?:e|s|es)? (?:groupes?|artistes?)|classement|étoiles?"), "Pas de notes ni de classement de la musique.", "warn"],
  [w("exposure|visibility|visibilité"), "Pay-to-play in disguise (“exposure”, “visibility”).", "error"],
  [w("fire|flames?|blaze|burn\\p{L}*|ignit\\p{L}*|hot"), "Fire imagery: the brand stays with light.", "error"],
  [w("flammes?|enflamm\\p{L}*|brûl\\p{L}*|incendi\\p{L}*|embras\\p{L}*|chaud\\p{L}*"), "Image du feu : la marque reste du côté de la lumière.", "error"],
  [w("small venues?|petits? lieux"), "Never “small venues” (VOICE.md).", "error"],
  [w("les lieux|des lieux|aux lieux|ces lieux|vos lieux"), "General mentions say « les salles et bars » (website-copy.md, decided 18 Nov 2026); « le lieu » only for one venue.", "error"],
  [w("answer(?:s|ing)?|répond\\p{L}*"), "Artists apply to a night (postuler), they don’t “answer” it (VOICE.md §04). Fine when quoting the manifesto.", "warn"],
  [w("balance"), "The soundcheck is « les balances » in French (VOICE.md §04).", "warn"],
  [w("marketplace|platform|plateforme|ecosystem|écosystème|perfect match|match parfait"), "Say what we do: the nights, the stage (VOICE.md §04).", "error"],
  [/—/, "No em dashes (VOICE.md, punctuation).", "error"],
  [/\s–\s/, "No dashes as punctuation: use a colon, a comma or a full stop.", "warn"],
  [/SHOWTIME|ShowTime|Show time/, "The name is “Showtime” in copy, never in capitals.", "error"],
  [/["']/, "Straight quotes or apostrophes: use ’ “ ” (« » in French).", "warn"],
  [/!.*!/s, "More than one exclamation mark: they’re rare.", "warn"],
];

// “feu/feux” is fire imagery, except in the tagline « Pleins feux. ».
const FEU = /(?<![\p{L}])feux?(?![\p{L}])/giu;
const EMOJI = /\p{Extended_Pictographic}/gu;

const FR_TU = w("tu|toi|ton|ta|tes|te|t’\\p{L}*");
const FR_VOUS = w("vous|votre|vos");

function textOf(post) {
  const bits = [post.headline, post.body, post.label];
  for (const s of post.slides ?? []) bits.push(s.headline, s.body, s.label, s.text);
  for (const s of post.scenes ?? []) {
    if (s.words) bits.push(s.words);
    if (typeof s.end === "string") bits.push(s.end);
    for (const p of s.photos ?? []) bits.push(p.text);
  }
  if (post.call) bits.push(post.call.venue, post.call.genres, post.call.wanted);
  return bits.filter(Boolean).join("\n");
}

function frenchPart(text, lang) {
  // Instagram captions are French first, then an English line after a blank line and “EN”.
  if (lang !== "fr") return "";
  return text.split(/\n\s*(?:EN|🇬🇧|—\s*EN)\b/)[0];
}

export function checkPost(post) {
  const issues = [];
  const add = (level, where, msg) => issues.push({ level, where, msg });

  // Shape
  for (const k of ["id", "date", "platforms", "template", "lang", "audience", "pillar"]) if (!post[k]) add("error", "post", `Missing “${k}”.`);
  const kinds = [...Object.keys(TEMPLATES), "carousel", "video"];
  if (post.template && !kinds.includes(post.template)) add("error", "post", `Unknown template “${post.template}” (${kinds.join(", ")}).`);
  if (post.audience && !["artist", "venue", "both"].includes(post.audience)) add("error", "post", "audience is artist, venue or both.");
  if (post.platforms?.includes("tiktok") && post.template !== "video") add("error", "post", "TikTok only takes video.");

  // Words, on the image text and on every caption
  const fields = [["image", textOf(post), post.lang]];
  for (const [platform, cap] of Object.entries(post.captions ?? {})) fields.push([`caption ${platform}`, cap, "fr"]);
  for (const [where, text, lang] of fields) {
    for (const [re, msg, level] of WORD_RULES) if (re.test(text)) add(level, where, `${msg} (“${text.match(re)[0].trim()}”)`);
    const feu = [...text.matchAll(FEU)].filter((m) => !/pleins\s+$/i.test(text.slice(Math.max(0, m.index - 8), m.index)));
    if (feu.length) add("error", where, "« feu » : image du feu (sauf « Pleins feux. »).");
    const emoji = text.match(EMOJI) ?? [];
    if (emoji.length > 1) add("error", where, `${emoji.length} emoji: one at most on social, and only if it adds meaning.`);
    // Address in French: tu with artists, vous with venues, on for both.
    const fr = where === "image" ? (lang === "fr" ? text : "") : frenchPart(text, lang);
    if (fr) {
      if (post.audience === "artist" && FR_VOUS.test(fr)) add("error", where, `Artist post in French: “tu”, not “vous” (“${fr.match(FR_VOUS)[0]}”).`);
      if (post.audience === "venue" && FR_TU.test(fr)) add("error", where, `Venue post in French: “vous”, not “tu” (“${fr.match(FR_TU)[0]}”).`);
      if (post.audience === "both" && (FR_TU.test(fr) || FR_VOUS.test(fr)))
        add("warn", where, `Post for both: prefer “on”, “les artistes”, “les salles et bars” to direct address (“${(fr.match(FR_TU) ?? fr.match(FR_VOUS))[0]}”).`);
    }
  }
  // The tagline is written one way only.
  const all = fields.map((f) => f[1]).join("\n");
  if (/lights up(?!\.)/i.test(all) && !all.includes(TAGLINE.en)) add("warn", "copy", "The tagline is “Lights up.” with a full stop.");
  if (/pleins feux(?!\.)/i.test(all) && !all.includes(TAGLINE.fr)) add("warn", "copy", "Le tagline s’écrit « Pleins feux. », avec un point.");

  // Venues: real names only for partners.
  if (post.call) {
    const real = PARTNERS.some((p) => p.toLowerCase() === String(post.call.venue).toLowerCase());
    if (!real && !post.call.example) add("error", "call", `“${post.call.venue}” isn't a partner: invent it and set example: true.`);
    if (real && !post.call.confirmed_by) add("error", "call", `A real night at ${post.call.venue}: add confirmed_by (who at the venue said yes).`);
  }

  // Photos: Safe and Sound only, credited.
  const photos = [post.photo, ...(post.slides ?? []).map((s) => s.photo), ...(post.scenes ?? []).flatMap((s) => (s.photos ?? []).map((p) => p.photo))].filter(Boolean);
  for (const p of photos) if (!PHOTOS.includes(p)) add("error", "photo", `“${p}” isn't one of the Safe and Sound photos (${PHOTOS.join(", ")}).`);
  if (photos.length) for (const [platform, cap] of Object.entries(post.captions ?? {})) if (!/Safe and Sound/.test(cap)) add("error", `caption ${platform}`, "Credit the photos: « Photo : Safe and Sound ».");

  // Captions: one per platform, within limits, with the link's ref.
  for (const platform of post.platforms ?? []) {
    const cap = post.captions?.[platform];
    if (!cap) { add("error", `caption ${platform}`, "Missing caption."); continue; }
    if (cap.length > CAPTION_LIMITS[platform]) add("error", `caption ${platform}`, `${cap.length} characters, limit ${CAPTION_LIMITS[platform]}.`);
    const tags = cap.match(/#[\p{L}\d_]+/gu) ?? [];
    if (tags.length > MAX_HASHTAGS[platform]) add("warn", `caption ${platform}`, `${tags.length} hashtags: keep to ${MAX_HASHTAGS[platform]}.`);
    if (platform === "instagram" && post.lang === "fr" && !/\n\s*EN\b/.test(cap)) add("warn", "caption instagram", "No English line (a line starting “EN” after the French).");
  }
  if (!post.link || !/[?&]ref=[\w-]+/.test(post.link)) add("error", "link", "The link needs a ?ref= so signups are counted (docs/social-strategy.md §6).");
  else if (post.link.split("ref=")[1].length > 60) add("error", "link", "ref is stored in 60 characters at most.");

  return issues;
}
