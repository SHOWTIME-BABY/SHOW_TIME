import type { UsualTimes } from "@/components/venue-profile/venue-profile-editor";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const MINUTES = /^\d{1,3}$/;

/** The venue's usual times (venue_profiles.usual_times) as the editor's fields; anything odd is left empty. */
export function usualTimes(value: unknown): UsualTimes {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const time = (k: string) => (typeof v[k] === "string" && TIME.test(v[k] as string) ? (v[k] as string) : "");
  const minutes = (k: string) => (typeof v[k] === "string" && MINUTES.test(v[k] as string) ? (v[k] as string) : "");
  return { loadIn: time("loadIn"), doors: time("doors"), curfew: time("curfew"), setLength: minutes("setLength"), headliner: minutes("headliner"), changeover: minutes("changeover"), soundcheck: minutes("soundcheck") };
}
