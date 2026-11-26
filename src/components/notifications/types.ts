// What the notifications screens receive (see docs/data-model.md → Notification). Times are ISO;
// the screens group them (Today / This week / Earlier) and write "2h", "1d", "8 Sept".

export type ArtistNotificationKind = "shortlisted" | "message" | "confirmed" | "new_call" | "closing_soon" | "proposal" | "not_selected" | "cancelled";

export type ArtistNotification = {
  id: string;
  kind: ArtistNotificationKind;
  at: string;
  read: boolean;
  venue: { name: string; coverSrc?: string };
  /** "Indie night · Tue 15 Sept", already formatted. */
  call: string;
  /** "YYYY-MM-DD", for the proposal's title. */
  date?: string;
  /** The message's text, the act who recommended (proposal), or the set time (confirmed). */
  text?: string;
  href: string;
};

export type VenueNotificationKind = "applied" | "withdrew" | "recommended" | "act_confirmed" | "dropped_out" | "lineup_complete" | "applications_closed";
export type VenueNotificationFilter = "applications" | "lineups" | "calls";

export const venueFilterOf: Record<VenueNotificationKind, VenueNotificationFilter> = {
  applied: "applications",
  withdrew: "applications",
  recommended: "applications",
  act_confirmed: "lineups",
  dropped_out: "lineups",
  lineup_complete: "lineups",
  applications_closed: "calls",
};

export type VenueNotification = {
  id: string;
  kind: VenueNotificationKind;
  at: string;
  read: boolean;
  /** The act it's about (applied, withdrew, confirmed…). */
  act?: string;
  /** Who recommended the act. */
  by?: string;
  /** "Indie night · Tue 15 Sept", already formatted. */
  call: string;
  /** lineup_complete: acts confirmed / wanted; applications_closed: how many applied. */
  count?: { n: number; total?: number };
  href: string;
};
