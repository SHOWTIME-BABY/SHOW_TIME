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

