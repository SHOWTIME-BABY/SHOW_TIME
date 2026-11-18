// Languages and public URLs for the website.
// French is the default and lives at the root (showtime.baby/artistes);
// English lives under /en with English slugs (showtime.baby/en/artists).
// Internally every page sits under app/[lang]/<page>; proxy.ts maps the
// public French URLs onto /fr/<page>.

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";
export const LOCALE_COOKIE = "showtime-lang";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

// Internal page name -> public path per language.
export const routes = {
  home: { fr: "/", en: "/en" },
  artists: { fr: "/artistes", en: "/en/artists" },
  venues: { fr: "/lieux", en: "/en/venues" },
  confirm: { fr: "/confirmer", en: "/en/confirm" },
  unsubscribe: { fr: "/desinscription", en: "/en/unsubscribe" },
  privacy: { fr: "/confidentialite", en: "/en/privacy" },
  legal: { fr: "/mentions-legales", en: "/en/legal" },
} as const;

export type PageName = keyof typeof routes;

export const href = (page: PageName, lang: Locale) => routes[page][lang];

// Public French path -> internal path, used by proxy.ts.
export const frenchRewrites: Record<string, string> = Object.fromEntries(
  (Object.keys(routes) as PageName[]).map((page) => [
    routes[page].fr,
    page === "home" ? "/fr" : `/fr/${page}`,
  ]),
);
