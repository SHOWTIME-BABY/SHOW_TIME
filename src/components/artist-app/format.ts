import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { plural } from "@/i18n/app/venue-app";
import type { ArtistCall } from "./types";

// Shared wording for Calls on the artist side, so the feed, the Call page and the sheet agree.

const locales = { en: enGB, fr };
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

/** "Tue 15 Sept" / "mar. 15 sept." */
export function shortDate(iso: string, lang: Locale) {
  return format(parseISO(iso), lang === "fr" ? "EEE d MMM" : "EEE d MMM", { locale: locales[lang] });
}

/** "Tuesday 15 September 2026" */
export function longDate(iso: string, lang: Locale) {
  return format(parseISO(iso), lang === "fr" ? "EEEE d MMMM yyyy" : "EEEE d MMMM yyyy", { locale: locales[lang] });
}

export function monthName(iso: string, lang: Locale) {
  return format(parseISO(iso), "MMMM", { locale: locales[lang] });
}

/** "€100", "70 / 30", or nothing. */
export function payAmount(call: ArtistCall, lang: Locale) {
  if (call.payType === "fixed_rate" && call.payAmount != null) return lang === "fr" ? `${call.payAmount} €` : `€${call.payAmount}`;
  if (call.payType === "door_split" && call.doorSplit != null) return `${call.doorSplit} / ${100 - call.doorSplit}`;
  return undefined;
}

/** ADR 0004 count line: "Looking for 2 acts" until someone is confirmed, then "1 of 3 acts confirmed". */
export function countLine(call: ArtistCall, t: ArtistAppCopy["feed"]) {
  return call.lineup.length === 0
    ? plural(t.looking, call.desiredArtistCount)
    : fill(t.confirmed, { n: call.lineup.length, total: call.desiredArtistCount });
}

/** Title, or the genres when there's none (data model): "Rock, Indie +5". */
export function subtitle(call: ArtistCall, max = 2) {
  if (call.title) return call.title;
  const shown = call.genres.slice(0, max).map((g) => g.label).join(", ");
  return call.genres.length > max ? `${shown} +${call.genres.length - max}` : shown;
}

/** The last day artists can apply ("YYYY-MM-DD"): applications_close_at is the midnight after it. */
export function closeDay(call: ArtistCall) {
  if (!call.applicationsCloseAt) return null;
  return format(new Date(new Date(call.applicationsCloseAt).getTime() - 1), "yyyy-MM-dd");
}

/** Days left to apply (0 = last day, negative = closed), or null when there's no deadline. */
export function daysLeft(call: ArtistCall, today: string) {
  const last = closeDay(call);
  return last ? differenceInCalendarDays(parseISO(last), parseISO(today)) : null;
}

export { fill };
