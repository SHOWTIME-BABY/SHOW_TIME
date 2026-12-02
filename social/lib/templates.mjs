// HTML for each social template, rendered by Playwright in render.mjs.
// Built from design-system/brand/GUIDELINES.md: pink and ink only, Instrument Sans,
// the print never redrawn (public/brand/), the logo never on a photo.
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { COLOURS, TAGLINE, PHOTO_CREDIT, STORY_SAFE } from "./brand.mjs";

export const ROOT = new URL("../../", import.meta.url).pathname;
export const asset = (rel) => pathToFileURL(join(ROOT, rel)).href;
const PRINT = asset("public/brand/spotlights.png");
const ICON = asset("public/brand/app-icon.png");
export const photoUrl = (name) => asset(`public/photos/${name}.jpg`);

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// French typography: narrow no-break space before : ; ? ! and inside « ».
export function typo(text = "", lang = "fr") {
  // Hyphens inside words never break a line (“Publiez-le”, “pay-to-play”).
  let s = String(text).replace(/'/g, "’").replace(/(?<=\p{L})-(?=\p{L})/gu, "\u2011");
  if (lang === "fr") s = s.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
  return s;
}
// Text for the page: escaped, typographed, line breaks kept.
export const t = (text, lang) => esc(typo(text, lang)).replace(/\n/g, "<br>");

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{overflow:hidden}
body{font-family:'Instrument Sans',sans-serif;background:var(--bg);color:var(--fg);-webkit-font-smoothing:antialiased;font-synthesis:none}
.paper{--bg:${COLOURS.paper};--fg:${COLOURS.ink};--soft:${COLOURS.paperSoft}}
.ink{--bg:${COLOURS.ink};--fg:${COLOURS.paper};--soft:#3a3636}
img{display:block}
/* The vertical lockup, as src/brand/brand-lockup.tsx: --k 1 = print 600px wide. */
.lockup{display:inline-flex;flex-direction:column;align-items:center}
.lockup .name{position:relative;z-index:1;display:flex;flex-direction:column;align-items:flex-start;font-weight:700;line-height:.81;font-size:calc(var(--k)*132px)}
.lockup .name span:first-child{letter-spacing:-.03em}
.lockup .name span:last-child{letter-spacing:-.01em;padding-left:.06em}
.lockup img{width:calc(var(--k)*600px);height:auto;margin-top:calc(var(--k)*-96px)}
.lockup .tag{font-weight:600;letter-spacing:-.02em;line-height:1;font-size:calc(var(--k)*68px);margin-top:calc(var(--k)*23px)}
.label{font-weight:600;font-size:34px;letter-spacing:-.01em}
.h{font-weight:700;letter-spacing:-.03em;line-height:1;text-wrap:balance}
.body{font-weight:500;font-size:40px;line-height:1.28;letter-spacing:-.005em;text-wrap:pretty}
.mark{display:flex;align-items:center;gap:22px;font-weight:600;font-size:34px}
.mark img{width:84px;height:84px;border-radius:19px}
.foot{display:flex;align-items:center;justify-content:space-between;gap:24px}
.foot .tagline{font-weight:600;font-size:40px;letter-spacing:-.02em}
.count{font-weight:600;font-size:30px}
.fitbox{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.fitbox>:first-child{margin-top:auto}
.credit{font-weight:500;font-size:26px}
`;

// Shrink each [data-fit] headline until its .fitbox stops overflowing.
export const FIT_SCRIPT = `
window.__fit = () => {
  for (const el of document.querySelectorAll('[data-fit]')) {
    const box = el.closest('.fitbox') || el.parentElement;
    let s = parseFloat(getComputedStyle(el).fontSize);
    const min = +el.dataset.fit;
    // Measure the content itself: scrollHeight also counts glyph overflow, which never shrinks away.
    const content = box.firstElementChild || el;
    const over = () => content.getBoundingClientRect().height > box.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    while (over() && s > min) {
      s -= 2; el.style.fontSize = s + 'px';
    }
  }
};`;

export function page({ w, h, tone = "paper", css = "", body, script = "" }) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600;700&display=block">
<style>${BASE_CSS}html,body{width:${w}px;height:${h}px}${css}</style></head>
<body class="${tone === "ink" ? "ink" : "paper"}">${body}<script>${FIT_SCRIPT}${script}</script></body></html>`;
}

export function lockupHtml(k, lang, { tagline = true } = {}) {
  return `<div class="lockup" style="--k:${k}" role="img" aria-label="Showtime">
<div class="name"><span>show</span><span>time</span></div><img src="${PRINT}" alt="">
${tagline ? `<span class="tag">${esc(TAGLINE[lang] ?? TAGLINE.fr)}</span>` : ""}</div>`;
}

const mark = () => `<div class="mark"><img src="${ICON}" alt=""><span>showtime.baby</span></div>`;
const foot = (lang, extra = "") => `<div class="foot">${mark()}${extra || `<span class="tagline">${esc(TAGLINE[lang])}</span>`}</div>`;

// Padding for the frame: Stories keep clear of the top bar and the reply bar.
function frame(w, h) {
  const story = h / w > 1.6;
  return story ? { pt: STORY_SAFE.top, pb: STORY_SAFE.bottom, px: 80 } : { pt: 80, pb: 72, px: 80 };
}
const shell = (w, h, inner, gap = 40) => {
  const f = frame(w, h);
  return `<main style="width:${w}px;height:${h}px;padding:${f.pt}px ${f.px}px ${f.pb}px;display:flex;flex-direction:column;gap:${gap}px">${inner}</main>`;
};
const top = (label, count, lang) =>
  label || count ? `<div class="foot"><span class="label">${t(label, lang)}</span>${count ? `<span class="count">${count}</span>` : ""}</div>` : "";

// ---------- Templates. Each takes the post's fields and a size, returns HTML. ----------

/** A big line of text: manifesto lines, venue arguments. */
export function quote(p, [w, h], count) {
  const L = p.lang;
  const inner = `${top(p.label, count, L)}
<div class="fitbox"><div><h1 class="h" data-fit="56" style="font-size:${h > 1600 ? 136 : 118}px">${t(p.headline, L)}</h1>
${p.body ? `<p class="body" style="margin-top:36px">${t(p.body, L)}</p>` : ""}</div></div>
${foot(L)}`;
  return page({ w, h, tone: p.tone, body: shell(w, h, inner) });
}

/** A Safe and Sound photo framed on pink or ink, with a line under it. Never the logo on the photo. */
export function photo(p, [w, h], count) {
  const L = p.lang;
  const story = h / w > 1.6;
  const ph = story ? 1000 : 780;
  const inner = `${top(p.label, count, L)}
<figure style="height:${ph}px;flex:none;overflow:hidden"><img src="${photoUrl(p.photo)}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:${p.focus ?? "50% 50%"}"></figure>
<div class="fitbox"><div><h1 class="h" data-fit="40" style="font-size:72px">${t(p.headline, L)}</h1>
${p.body ? `<p class="body" style="margin-top:20px;font-size:34px">${t(p.body, L)}</p>` : ""}</div></div>
${foot(L, `<span class="credit">${esc(PHOTO_CREDIT[L])}</span>`)}`;
  return page({ w, h, tone: p.tone, body: shell(w, h, inner, 32) });
}

/** A night, shown like a Call: date, venue, artists wanted, genres, pay. */
export function call(p, [w, h], count) {
  const L = p.lang;
  const c = p.call;
  const labels = L === "fr"
    ? { wanted: "Artistes recherchés", genres: "Genres", pay: "Cachet", example: "Exemple" }
    : { wanted: "Artists wanted", genres: "Genres", pay: "Pay", example: "Example" };
  const row = (k, v) => (v ? `<div class="row"><span>${labels[k]}</span><b>${t(v, L)}</b></div>` : "");
  const css = `.card{background:var(--fg);color:var(--bg);padding:52px 56px;display:flex;flex-direction:column;gap:14px}
.pill{align-self:flex-start;border:2.5px dashed currentColor;border-radius:999px;padding:4px 20px;font-weight:600;font-size:28px;margin-bottom:10px}
.date{font-weight:700;font-size:96px;letter-spacing:-.03em;line-height:.95}
.venue{font-weight:600;font-size:46px;letter-spacing:-.015em;margin-top:6px}
.city{font-weight:500;font-size:34px}
.rows{margin-top:22px;display:flex;flex-direction:column}
.row{display:flex;justify-content:space-between;gap:24px;padding:16px 0;border-top:2px solid color-mix(in srgb,var(--bg) 35%,transparent);font-size:34px;font-weight:500}
.row b{font-weight:600;text-align:right}`;
  const inner = `${top(p.label, count, L)}
<div class="fitbox"><div><h1 class="h" data-fit="48" style="font-size:84px">${t(p.headline, L)}</h1></div></div>
<section class="card">${c.example ? `<span class="pill">${labels.example}</span>` : ""}
<div class="date">${t(c.day, L)}${c.time ? ` · ${t(c.time, L)}` : ""}</div>
<div class="venue">${t(c.venue, L)}</div>${c.city ? `<div class="city">${t(c.city, L)}</div>` : ""}
<div class="rows">${row("wanted", c.wanted)}${row("genres", c.genres)}${row("pay", c.pay)}</div></section>
${foot(L)}`;
  return page({ w, h, tone: p.tone, css, body: shell(w, h, inner, 40) });
}

/** The lockup with the tagline, and an optional line under it. */
export function lockup(p, [w, h], count) {
  const L = p.lang;
  // Smaller with a line under it, so the line and showtime.baby always fit.
  const k = (w * (p.headline ? 0.5 : 0.66)) / 600;
  const inner = `${top(p.label, count, L)}
<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px;text-align:center">
${lockupHtml(k, L)}
${p.headline ? `<p class="body" style="font-weight:600;font-size:46px;max-width:860px">${t(p.headline, L)}</p>` : ""}</div>
<div class="foot" style="justify-content:center"><span class="mark" style="font-size:38px">showtime.baby</span></div>`;
  return page({ w, h, tone: p.tone, body: shell(w, h, inner) });
}

/** A heading and a paragraph: carousel inner slides. */
export function text(p, [w, h], count) {
  const L = p.lang;
  const inner = `${top(p.label, count, L)}
<div class="fitbox"><div><h1 class="h" data-fit="48" style="font-size:96px">${t(p.headline, L)}</h1>
${p.body ? `<p class="body" style="margin-top:40px;font-size:44px">${t(p.body, L)}</p>` : ""}</div></div>
${foot(L)}`;
  return page({ w, h, tone: p.tone, body: shell(w, h, inner) });
}

export const TEMPLATES = { quote, photo, call, lockup, text };
