// Checks on what reaches the profile Server Actions. Anyone can call a Server Action with
// anything, so the shape is checked here; the access rules (RLS) decide who may change what.

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
export const orNull = (value: string) => value || null;

/** Website and social links: http(s) only, so a link can never run script when clicked. */
export function cleanLinks(links: unknown, max = 12): { platform: string; url: string }[] {
  if (!Array.isArray(links)) return [];
  const out: { platform: string; url: string }[] = [];
  for (const link of links.slice(0, max)) {
    const url = text(link?.url, 500);
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      continue;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
    out.push({ platform: text(link?.platform, 40) || parsed.hostname.replace(/^www\./, ""), url: parsed.href });
  }
  return out;
}

export const position = (place: unknown) => {
  const p = place as { town?: unknown; lat?: unknown; lng?: unknown } | undefined;
  return p && typeof p.lat === "number" && typeof p.lng === "number" && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180
    ? { city: text(p.town, 120), lat: p.lat, lng: p.lng }
    : null;
};


export type Provider = "spotify" | "soundcloud" | "bandcamp" | "youtube" | "vimeo";
const hosts: [Provider, RegExp][] = [
  ["spotify", /(^|\.)spotify\.com$/],
  ["soundcloud", /(^|\.)soundcloud\.com$/],
  ["bandcamp", /(^|\.)bandcamp\.com$/],
  ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["vimeo", /(^|\.)vimeo\.com$/],
];

/**
 * Music and video links as the editor holds them (typed text): kept when they're a web link to a
 * provider we know, split into music_embeds and video_links. Also used when reading, so a link
 * written to the database some other way never reaches a page unless it passes.
 */
export function cleanMusic(links: unknown, max = 12) {
  const music: { provider: Exclude<Provider, "youtube" | "vimeo">; url: string }[] = [];
  const videos: { provider: "youtube" | "vimeo"; url: string }[] = [];
  for (const raw of (Array.isArray(links) ? links : []).slice(0, max)) {
    let url = text(typeof raw === "string" ? raw : (raw as { url?: unknown })?.url, 500);
    if (!url) continue;
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      continue;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") continue;
    const provider = hosts.find(([, host]) => host.test(parsed.hostname))?.[0];
    if (!provider) continue;
    if (provider === "youtube" || provider === "vimeo") videos.push({ provider, url: parsed.href });
    else music.push({ provider, url: parsed.href });
  }
  return { music, videos };
}

/** A past gig's proof link: https only (it can become an <a href>), or "" when it isn't one. */
export function proofLink(value: unknown) {
  const url = text(value, 500);
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !/\s/.test(url) ? parsed.href : "";
  } catch {
    return "";
  }
}

/** Names (instruments, …): trimmed, no repeats, at most `max`. */
export function cleanNames(names: unknown, max = 30, length = 80) {
  const out: string[] = [];
  for (const name of Array.isArray(names) ? names : []) {
    const value = text(name, length);
    if (value && !out.some((n) => n.toLowerCase() === value.toLowerCase())) out.push(value);
    if (out.length >= max) break;
  }
  return out;
}

/** Slugs (genres, equipment): lowercase words and dashes, at most `max`. */
export const cleanSlugs = (slugs: unknown, max: number) =>
  [...new Set((Array.isArray(slugs) ? slugs : []).filter((s): s is string => typeof s === "string" && /^[a-z0-9-]{1,60}$/.test(s)))].slice(0, max);
