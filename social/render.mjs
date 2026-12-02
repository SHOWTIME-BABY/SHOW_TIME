#!/usr/bin/env node
// Render a week of social posts: check the copy, render every asset at every size,
// write the captions and a review page.
//
//   node social/render.mjs social/posts/2026-w50.yaml            all posts
//   node social/render.mjs social/posts/2026-w50.yaml --only id   one post
//   node social/render.mjs social/posts/2026-w50.yaml --check     copy check only
//   node social/render.mjs social/posts/2026-w50.yaml --no-video  skip the MP4s (faster)
//
// Output: social/out/<week>/ (git-ignored), with index.html to review the week.
// Needs Playwright's Chromium (npx playwright install chromium) and ffmpeg.
import { readFile, writeFile, mkdir, rm, readdir, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { basename, extname, join } from "node:path";
import { parse } from "yaml";
import { chromium } from "playwright";
import { TEMPLATES, ROOT } from "./lib/templates.mjs";
import { videoHtml } from "./lib/video.mjs";
import { checkPost } from "./lib/check.mjs";
import { SIZES, PILLARS } from "./lib/brand.mjs";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const checkOnly = args.includes("--check");
const noVideo = args.includes("--no-video");
const FPS = 30;

if (!file) {
  console.error("Usage: node social/render.mjs social/posts/<week>.yaml [--only id] [--check] [--no-video]");
  process.exit(1);
}

const sheet = parse(await readFile(file, "utf8"));
const week = sheet.week ?? basename(file, ".yaml");
const posts = (sheet.posts ?? []).filter((p) => !only || p.id === only);
const OUT = join(ROOT, "social/out", week);

// ---------- Check ----------
let errors = 0;
const results = new Map();
for (const post of posts) {
  const issues = checkPost(post);
  results.set(post.id, issues);
  for (const i of issues) {
    if (i.level === "error") errors++;
    console.log(`${i.level === "error" ? "✗" : "!"} ${post.id} · ${i.where}: ${i.msg}`);
  }
}
console.log(`${posts.length} posts checked: ${errors} errors, ${[...results.values()].flat().length - errors} warnings.`);
if (checkOnly) process.exit(errors ? 1 : 0);

// ---------- Render ----------
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const pg = await ctx.newPage();

async function load(html, name, [w, h]) {
  const path = join(OUT, "_html", `${name.replace(/[/\\]/g, "_")}.html`);
  await mkdir(join(OUT, "_html"), { recursive: true });
  await writeFile(path, html);
  await pg.setViewportSize({ width: w, height: h });
  await pg.goto(`file://${path}`, { waitUntil: "networkidle" });
  await pg.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    window.__fit?.();
  });
}

async function still(html, out, size) {
  await load(html, out, size);
  await pg.screenshot({ path: join(OUT, out), type: "png" });
  return out;
}

async function pdf(htmls, out, [w, h]) {
  // LinkedIn takes a carousel as a PDF document, one slide per page.
  const pages = [];
  for (const [i, html] of htmls.entries()) {
    await load(html, `${out}-${i}`, [w, h]);
    pages.push(await pg.screenshot({ type: "png" }));
  }
  const doc = `<!doctype html><style>@page{size:${w}px ${h}px;margin:0}body{margin:0}img{display:block;width:${w}px;height:${h}px;page-break-after:always}</style>${pages
    .map((b) => `<img src="data:image/png;base64,${b.toString("base64")}">`)
    .join("")}`;
  await pg.setContent(doc, { waitUntil: "load" });
  await pg.pdf({ path: join(OUT, out), width: `${w}px`, height: `${h}px`, printBackground: true });
  return out;
}

async function video(post, out) {
  const size = SIZES.video;
  await load(videoHtml(post), `${post.id}-video`, size);
  const duration = await pg.evaluate(() => window.__duration);
  const frames = Math.round(duration * FPS);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", join(OUT, out)]);
  let stderr = "";
  ff.stderr.on("data", (d) => (stderr += d));
  ff.stdin.on("error", () => {}); // reported through "close" below
  const done = new Promise((res, rej) => {
    ff.on("error", (e) => rej(new Error(`ffmpeg didn't start (${e.code}). Install it: brew install ffmpeg`)));
    ff.on("close", (c, sig) => (c === 0 ? res() : rej(new Error(`ffmpeg failed (${sig ?? `exit ${c}`}):\n${stderr.trim()}\nIf a library is missing: brew reinstall ffmpeg`))));
  });
  for (let f = 0; f < frames; f++) {
    await pg.evaluate((t) => window.__seek(t), f / FPS);
    const buf = await pg.screenshot({ type: "jpeg", quality: 92 });
    if (ff.exitCode !== null || ff.stdin.destroyed) break;
    if (!ff.stdin.write(buf)) await Promise.race([new Promise((r) => ff.stdin.once("drain", r)), done]);
  }
  ff.stdin.end();
  await done;
  // The cover: the end of the video (the lockup), unless the post picks a moment.
  await pg.evaluate((t) => window.__seek(t), post.cover_at ?? duration - 0.05);
  const cover = out.replace(/\.mp4$/, "-cover.png");
  await pg.screenshot({ path: join(OUT, cover), type: "png" });
  return { video: out, cover, duration };
}

const review = [];
for (const post of posts) {
  if (results.get(post.id).some((i) => i.level === "error")) {
    console.log(`– ${post.id}: not rendered (fix the errors first)`);
    review.push({ post, files: [], issues: results.get(post.id) });
    continue;
  }
  // Work files per post; the files to post are copied into one folder per platform below.
  const dir = `_work/${post.id}`;
  const files = [];
  const P = post.platforms;
  if (post.template !== "video") {
    // Stills are quick: start from an empty folder so no old slide is left behind.
    await rm(join(OUT, dir), { recursive: true, force: true });
    await mkdir(join(OUT, dir), { recursive: true });
  }

  if (post.template === "video") {
    // Encoding takes a while, so an unchanged video is reused: the stamp holds a hash of
    // its page (scenes, text, timing) and of the cover moment.
    await mkdir(join(OUT, dir), { recursive: true });
    const stamp = join(OUT, dir, ".video.json");
    const hash = createHash("sha1").update(videoHtml(post) + String(post.cover_at)).digest("hex");
    const prev = await readFile(stamp, "utf8").then(JSON.parse, () => null);
    let v = prev?.hash === hash && existsSync(join(OUT, prev.video)) && existsSync(join(OUT, prev.cover)) ? prev : null;
    if (v) console.log(`  ${post.id}: video unchanged, reused`);
    else if (!noVideo) {
      v = { hash, ...(await video(post, `${dir}/reel-tiktok.mp4`)) };
      await writeFile(stamp, JSON.stringify(v));
    }
    const to = [...(P.includes("instagram") ? [["instagram", "reel"]] : []), ...(P.includes("tiktok") ? [["tiktok", "video"]] : [])];
    if (v) files.push({ kind: "video", path: v.video, cover: v.cover, to, label: `${P.includes("instagram") ? "Reel" : "TikTok"}${P.includes("instagram") && P.includes("tiktok") ? " + TikTok" : ""} · ${v.duration.toFixed(1)} s` });
  } else if (post.template === "carousel") {
    const slides = post.slides.map((s) => ({ ...post, ...s, template: undefined }));
    const htmls = slides.map((s, i) => TEMPLATES[s.kind ?? "text"](s, SIZES.feed, `${i + 1}/${slides.length}`));
    if (P.includes("instagram"))
      for (const [i, html] of htmls.entries())
        files.push({ kind: "image", path: await still(html, `${dir}/carousel-${String(i + 1).padStart(2, "0")}.png`, SIZES.feed), to: [["instagram", `carousel-${String(i + 1).padStart(2, "0")}`]], label: `Instagram slide ${i + 1}` });
    if (P.includes("linkedin")) files.push({ kind: "pdf", path: await pdf(htmls, `${dir}/linkedin-carousel.pdf`, SIZES.feed), to: [["linkedin", "carousel"]], label: "LinkedIn PDF carousel" });
    // The cover as a Story, to share the carousel.
    if (P.includes("instagram")) {
      const first = { ...slides[0] };
      files.push({ kind: "image", path: await still(TEMPLATES[first.kind ?? "text"](first, SIZES.story), `${dir}/story.png`, SIZES.story), to: [["instagram", "story"]], label: "Story (shares the post)" });
    }
  } else {
    const tpl = TEMPLATES[post.template];
    if (P.includes("instagram")) {
      files.push({ kind: "image", path: await still(tpl(post, SIZES.feed), `${dir}/feed.png`, SIZES.feed), to: [["instagram", "post"]], label: "Instagram feed 4:5" });
      files.push({ kind: "image", path: await still(tpl(post, SIZES.story), `${dir}/story.png`, SIZES.story), to: [["instagram", "story"]], label: "Story 9:16" });
    }
    if (P.includes("linkedin")) {
      const li = post.linkedin ? { ...post, ...post.linkedin } : post;
      files.push({ kind: "image", path: await still(tpl(li, SIZES.feed), `${dir}/linkedin.png`, SIZES.feed), to: [["linkedin", "post"]], label: "LinkedIn 4:5" });
    }
  }

  // Captions, ready to paste.
  const caps = Object.entries(post.captions ?? {}).map(([k, v]) => `── ${k} ──\n${v.trim()}\n`);
  caps.push(`── link ──\nhttps://${post.link.replace(/^https?:\/\//, "")}\n`);
  await writeFile(join(OUT, dir, "captions.txt"), caps.join("\n"));
  // Ready to post: social/out/<week>/<platform>/<date>-<post>-<file>, with the caption beside it.
  const prefix = `${post.date}-${post.id.replace(/^w\d+-/, "")}`;
  for (const plat of ["instagram", "tiktok", "linkedin"]) {
    const d = join(OUT, plat);
    await mkdir(d, { recursive: true });
    for (const f of await readdir(d)) if (f.startsWith(`${prefix}-`)) await rm(join(d, f));
  }
  for (const f of files) {
    f.copies = [];
    for (const [plat, name] of f.to) {
      const rel = `${plat}/${prefix}-${name}${extname(f.path)}`;
      await copyFile(join(OUT, f.path), join(OUT, rel));
      f.copies.push(rel);
      if (f.cover) await copyFile(join(OUT, f.cover), join(OUT, `${plat}/${prefix}-${name}-cover.png`));
    }
  }
  for (const plat of P) {
    const cap = post.captions?.[plat]?.trim();
    if (!cap) continue;
    const link = `https://${post.link.replace(/^https?:\/\//, "")}`;
    const where = cap.includes("showtime.baby") ? "" : `\n\n── link ${plat === "linkedin" ? "(first comment)" : "(in bio)"} ──\n${link}`;
    await writeFile(join(OUT, plat, `${prefix}-caption.txt`), `${post.date} · ${post.time ?? ""} · ${post.title ?? post.id}\n\n${cap}${where}\n`);
  }
  console.log(`✓ ${post.id}: ${files.map((f) => f.copies.join(", ")).join(", ")}`);
  review.push({ post, files, issues: results.get(post.id) });
}
await browser.close();

// ---------- Review page ----------
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const days = { 0: "dim.", 1: "lun.", 2: "mar.", 3: "mer.", 4: "jeu.", 5: "ven.", 6: "sam." };
const when = (p) => { const d = new Date(`${p.date}T12:00:00`); return `${days[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}${p.time ? ` · ${p.time}` : ""}`; };
const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Showtime social · ${esc(week)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500;600;700&display=swap">
<style>
body{margin:0;background:#e682b8;color:#2b2929;font-family:'Instrument Sans',sans-serif;font-size:16px;line-height:1.45}
header,article{max-width:1240px;margin:0 auto;padding:32px 24px}
h1{font-size:56px;letter-spacing:-.04em;line-height:.9;margin:0 0 12px}
h2{font-size:28px;letter-spacing:-.02em;margin:0}
article{border-top:2px solid #2b2929}
.meta{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}
.meta span{border:1.5px solid #2b2929;border-radius:999px;padding:2px 12px;font-weight:600;font-size:14px}
.files{display:flex;gap:16px;overflow-x:auto;padding-bottom:8px}
.files figure{margin:0;flex:none;display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600}
.files img,.files video{height:420px;width:auto;display:block;background:#2b2929}
.files a.pdf{height:420px;width:200px;display:grid;place-items:center;background:#2b2929;color:#e682b8;text-decoration:none}
.caps{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-top:18px}
.caps pre{white-space:pre-wrap;font:inherit;background:#eea8cd;padding:14px;margin:6px 0 0}
.issues{list-style:none;padding:0;margin:14px 0 0}
.issues li{padding:4px 0}
.issues .error{font-weight:700}
</style>
<header><h1>Social · ${esc(week)}</h1><p>${posts.length} posts, ${errors} errors. Review each post, edit <code>${esc(file.replace(ROOT, ""))}</code>, render again, then post by hand. Files to post and their captions are in the <a href="instagram/">instagram</a>, <a href="tiktok/">tiktok</a> and <a href="linkedin/">linkedin</a> folders, named by date.</p></header>
${review
  .sort((a, b) => `${a.post.date}${a.post.time}`.localeCompare(`${b.post.date}${b.post.time}`))
  .map(({ post, files, issues }) => `<article id="${esc(post.id)}">
<h2>${esc(when(post))} · ${esc(post.title ?? post.headline ?? post.id)}${post.posted ? ` · posted ${esc(String(post.posted))}` : ""}</h2>
<div class="meta"><span>${esc(post.platforms.join(" + "))}</span><span>${esc(PILLARS[post.pillar]?.fr ?? post.pillar)}</span><span>${esc({ artist: "artistes · tu", venue: "lieux · vous", both: "les deux · on" }[post.audience] ?? post.audience)}</span><span>${esc(post.template)}</span><span>${esc(post.link)}</span></div>
<div class="files">${files
    .map((f) => f.kind === "video"
      ? `<figure><video src="${esc(f.path)}" poster="${esc(f.cover)}" controls muted loop playsinline></video><figcaption>${esc(f.label)}</figcaption></figure>`
      : f.kind === "pdf"
        ? `<figure><a class="pdf" href="${esc(f.path)}">PDF ↗</a><figcaption>${esc(f.label)}</figcaption></figure>`
        : `<figure><a href="${esc(f.path)}"><img src="${esc(f.path)}" alt=""></a><figcaption>${esc(f.label)}</figcaption></figure>`)
    .join("")}</div>
${issues.length ? `<ul class="issues">${issues.map((i) => `<li class="${i.level}">${i.level === "error" ? "✗" : "!"} ${esc(i.where)}: ${esc(i.msg)}</li>`).join("")}</ul>` : ""}
<div class="caps">${Object.entries(post.captions ?? {}).map(([k, v]) => `<div><b>${esc(k)}</b><pre>${esc(v.trim())}</pre></div>`).join("")}</div>
</article>`)
  .join("\n")}`;
await writeFile(join(OUT, "index.html"), html);
console.log(`Review: ${join(OUT, "index.html")}`);
process.exit(errors ? 1 : 0);
