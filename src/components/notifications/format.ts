import { differenceInCalendarDays, differenceInHours, differenceInMinutes, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import type { Locale } from "@/i18n/config";
import type { NotificationsCopy } from "@/i18n/app/notifications";

export type TimeGroup = "today" | "week" | "earlier";

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

/** Today / This week (the 6 days before) / Earlier, by calendar day. */
export function timeGroup(at: string, now: Date): TimeGroup {
  const days = differenceInCalendarDays(now, parseISO(at));
  return days <= 0 ? "today" : days < 7 ? "week" : "earlier";
}

/** "now", "12m", "2h", "3d", then the date ("8 Sept"). */
export function relativeTime(at: string, now: Date, t: NotificationsCopy["time"], lang: Locale) {
  const date = parseISO(at);
  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return t.now;
  if (minutes < 60) return fill(t.minutes, { n: minutes });
  const hours = differenceInHours(now, date);
  if (hours < 24) return fill(t.hours, { n: hours });
  const days = differenceInCalendarDays(now, date);
  if (days < 7) return fill(t.days, { n: days });
  return format(date, "d MMM", { locale: lang === "fr" ? fr : enGB });
}

export function groupByTime<T extends { at: string }>(items: T[], now: Date) {
  const sorted = [...items].sort((a, b) => b.at.localeCompare(a.at));
  return (["today", "week", "earlier"] as const).map((group) => ({ group, items: sorted.filter((i) => timeGroup(i.at, now) === group) })).filter((g) => g.items.length);
}

export { fill };
