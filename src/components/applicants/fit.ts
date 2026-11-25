import type { ApplicantsCopy } from "@/i18n/app/applicants";
import type { ReviewApplication, ReviewCall } from "./types";

export type FitRow = { ok: boolean; text: string; kind: "equipment" | "genre" };

// "Fit with your Call", from data only: the act's equipment needs checked against the venue's
// equipment, and its genres against the ones the Call asks for. No guesses about soundcheck or
// set length: the application doesn't hold them.
export function fitWithCall(application: ReviewApplication, call: ReviewCall, t: ApplicantsCopy["fit"], list: (items: string[]) => string): FitRow[] {
  const rows: FitRow[] = [];
  const has = new Set(call.venueEquipment);
  const covered = application.artist.backline.filter((tag) => has.has(tag.slug));
  const missing = application.artist.backline.filter((tag) => !has.has(tag.slug));

  if (covered.length) rows.push({ kind: "equipment", ok: true, text: t.uses.replace("{items}", list(covered.map((tag) => tag.label.toLowerCase()))) });
  for (const tag of missing) rows.push({ kind: "equipment", ok: false, text: t.needs.replace("{item}", tag.label.toLowerCase()) });
  if (!application.artist.backline.length) rows.push({ kind: "equipment", ok: true, text: t.noBackline });

  if (call.genres.length && application.artist.genres.length) {
    const wanted = new Set(call.genres);
    const matching = application.artist.genres.filter((g) => wanted.has(g.slug));
    rows.push(
      matching.length
        ? { kind: "genre", ok: true, text: t.genres.replace("{genres}", list(matching.map((g) => g.label))) }
        : { kind: "genre", ok: false, text: t.noGenre.replace("{genres}", list(application.artist.genres.slice(0, 2).map((g) => g.label))) },
    );
  }
  return rows;
}
