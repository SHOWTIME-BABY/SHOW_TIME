// Generated videos for Reels and TikTok (1080×1920, silent: Mía adds a track from the
// platform's library when posting). Nothing is filmed (decided 1 Dec 2026).
//
// A video is a list of scenes. The page exposes window.__seek(t) so render.mjs can
// step through it frame by frame, which keeps every frame exact.
//   intro  the lights: cans appear off, light up, flicker, the pink floods, the name lands
//          (the website hero's arrival, from the print's layers in public/brand/splash/)
//   photos Safe and Sound photos framed on pink, one line each, a slow push-in
//   words  a line building word by word
//   end    the lockup with the tagline, and showtime.baby
import { asset, page, photoUrl, t, typo, lockupHtml } from "./templates.mjs";
import { PHOTO_CREDIT, VIDEO_SAFE } from "./brand.mjs";

const W = 1080;
const H = 1920;
const S = VIDEO_SAFE;
const splash = (n) => asset(`public/brand/splash/${n}.png`);

const DUR = { intro: 3.2, photo: 1.9, end: 2.4, wordStep: 0.17, wordHold: 1.4 };
const FADE = 0.22;

function sceneLength(s) {
  if (s.intro) return DUR.intro;
  if (s.photos) return s.photos.length * DUR.photo;
  if (s.words) return typo(s.words).split(/\s+/).length * DUR.wordStep + DUR.wordHold;
  if (s.end) return DUR.end;
  throw new Error(`Unknown scene: ${JSON.stringify(s)}`);
}

export function videoLength(post) {
  return post.scenes.reduce((a, s) => a + sceneLength(s), 0);
}

export function videoHtml(post) {
  const L = post.lang;
  let at = 0;
  const parts = [];
  const timeline = [];
  // The rig: the print's layers on one 1200 × 1226 frame, shown 840 wide (k = 1.4 for the name).
  const P = 840;
  const k = P / 600;
  post.scenes.forEach((s, i) => {
    const len = sceneLength(s);
    const id = `s${i}`;
    if (s.intro) {
      parts.push(`<section id="${id}" class="scene" data-kind="intro">
<div class="flood"></div>
<div class="rig" style="top:${S.top + 120}px">
  <div class="lockup" style="--k:${k}"><div class="name iname"><span>show</span><span>time</span></div>
  <div class="layers" style="width:${P}px;height:${(P * 1226) / 1200}px;margin-top:${-96 * k}px">
    <img class="stage lit" src="${splash("stage")}"><img class="yoke" src="${splash("yoke-left")}"><img class="yoke" src="${splash("yoke-right")}">
    <img class="can" src="${splash("can-left-off")}"><img class="can" src="${splash("can-right-off")}">
    <img class="can lit" src="${splash("can-left-on")}"><img class="can lit" src="${splash("can-right-on")}">
  </div><span class="tag itag">${t(post.tagline === false ? "" : L === "en" ? "Lights up." : "Pleins feux.", L)}</span></div>
</div></section>`);
      timeline.push({ id, kind: "intro", start: at, len });
    } else if (s.photos) {
      s.photos.forEach((ph, j) => {
        parts.push(`<section id="${id}-${j}" class="scene" data-kind="photo">
<figure class="ph"><img src="${photoUrl(ph.photo)}" style="object-position:${ph.focus ?? "50% 50%"}"></figure>
<h1 class="h pline">${t(ph.text ?? "", L)}</h1><span class="credit pcredit">${PHOTO_CREDIT[L]}</span></section>`);
        timeline.push({ id: `${id}-${j}`, kind: "photo", start: at + j * DUR.photo, len: DUR.photo });
      });
    } else if (s.words) {
      const words = typo(s.words, L).split(/\s+/);
      parts.push(`<section id="${id}" class="scene ${s.tone === "ink" ? "ink" : "paper"}" data-kind="words">
<div class="wbox"><h1 class="h words" data-fit="60">${words.map((w) => `<span class="w">${t(w, L)}</span>`).join(" ")}</h1></div></section>`);
      timeline.push({ id, kind: "words", start: at, len, n: words.length });
    } else if (s.end) {
      parts.push(`<section id="${id}" class="scene" data-kind="end">
<div class="endbox">${lockupHtml((W * 0.62) / 600, L)}<span class="mark" style="font-size:42px">showtime.baby</span>
${s.end && typeof s.end === "string" ? `<p class="body" style="font-weight:600;text-align:center;max-width:760px">${t(s.end, L)}</p>` : ""}</div></section>`);
      timeline.push({ id, kind: "end", start: at, len });
    }
    at += len;
  });

  const css = `
body{position:relative;background:var(--bg)}
.scene{position:absolute;inset:0;opacity:0;background:var(--bg);color:var(--fg)}
.scene[data-kind=intro]{background:#2b2929}
.flood{position:absolute;inset:0;background:#e682b8;opacity:0}
.rig{position:absolute;left:0;right:0;display:flex;justify-content:center}
.layers{position:relative}
.layers img{position:absolute;inset:0;width:100%;height:100%;margin:0}
.iname,.itag{opacity:0}
.ph{position:absolute;left:${S.left}px;width:${W - S.left - S.right + 60}px;top:${S.top + 40}px;height:1060px;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}
.pline{position:absolute;left:${S.left}px;right:${S.right}px;top:${S.top + 1130}px;font-size:68px}
.pcredit{position:absolute;left:${S.left}px;top:${H - S.bottom - 40}px}
.wbox{position:absolute;left:${S.left}px;right:${S.right}px;top:${S.top + 100}px;bottom:${S.bottom + 40}px;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
.words{font-size:132px;line-height:1.02}
.w{opacity:0}
.endbox{position:absolute;left:0;right:0;top:${S.top + 140}px;display:flex;flex-direction:column;align-items:center;gap:64px}
`;

  const script = `
const TL = ${JSON.stringify(timeline)};
const D = ${JSON.stringify(DUR)}; const FADE = ${FADE};
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => x * x * (3 - 2 * x);
window.__duration = ${at.toFixed(3)};
window.__seek = (time) => {
  for (const s of TL) {
    const el = document.getElementById(s.id);
    const lt = time - s.start;
    const first = s.start === 0, last = Math.abs(s.start + s.len - window.__duration) < 1e-6;
    // Each scene fades in over the one before, which stays underneath until it's covered.
    const shown = lt >= 0 && (last || lt < s.len + FADE);
    el.style.opacity = shown ? (first ? 1 : ease(clamp(lt / FADE))) : 0;
    el.style.zIndex = TL.indexOf(s) + 1;
    if (s.kind === 'intro') {
      // 0–0.4 cans appear off · 0.9 on · 1.45 off · 1.7 on · 2.05 the pink floods · 2.5 the tagline
      el.querySelectorAll('.can,.yoke').forEach((n) => n.style.opacity = ease(clamp(lt / 0.4)));
      const on = (lt >= 0.9 && lt < 1.45) || lt >= 1.7;
      el.querySelectorAll('.lit').forEach((n) => n.style.opacity = on ? 1 : 0);
      const f = ease(clamp((lt - 2.05) / 0.3));
      el.querySelector('.flood').style.opacity = f;
      el.querySelector('.iname').style.opacity = f;
      el.querySelector('.iname').style.color = '#2b2929';
      el.querySelector('.itag').style.color = '#2b2929';
      el.querySelector('.itag').style.opacity = ease(clamp((lt - 2.5) / 0.3));
    } else if (s.kind === 'photo') {
      el.querySelector('.ph img').style.transform = 'scale(' + (1 + 0.06 * clamp(lt / s.len)) + ')';
    } else if (s.kind === 'words') {
      el.querySelectorAll('.w').forEach((n, i) => n.style.opacity = ease(clamp((lt - i * D.wordStep) / 0.12)));
    } else if (s.kind === 'end') {
      el.querySelector('.endbox').style.transform = 'translateY(' + (1 - ease(clamp(lt / 0.5))) * 24 + 'px)';
    }
  }
};`;
  return page({ w: W, h: H, tone: "paper", css, body: parts.join("\n"), script });
}
