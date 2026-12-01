// Which notification kinds each side can switch, grouped as in Wonder (Venue Desktop Settings,
// Artist Settings Notifications; approved 30 Nov 2026). Plain module: the server pages count
// "7 of 9 on" from it too. Always-on kinds match the always_on check in
// supabase/migrations/20261130120000_settings.sql.

export type VenueKind = "applied" | "withdrew" | "recommended" | "act_confirmed" | "dropped_out" | "lineup_complete" | "applications_closed" | "group_message";
export type ArtistKind = "shortlisted" | "confirmed" | "proposal" | "not_selected" | "new_call" | "closing_soon" | "cancelled" | "message" | "group_message";
export type NotificationKind = VenueKind | ArtistKind;

export type NotificationGroup = {
  key: "applications" | "lineup" | "messages" | "yourApplications" | "calls";
  kinds: NotificationKind[];
};

export const alwaysOn: NotificationKind[] = ["dropped_out", "confirmed", "cancelled"];

export const notificationGroups: Record<"venue" | "artist", NotificationGroup[]> = {
  venue: [
    { key: "applications", kinds: ["applied", "withdrew", "recommended"] },
    { key: "lineup", kinds: ["act_confirmed", "dropped_out", "lineup_complete", "applications_closed"] },
    { key: "messages", kinds: ["group_message"] },
  ],
  artist: [
    { key: "yourApplications", kinds: ["shortlisted", "confirmed", "proposal", "not_selected"] },
    { key: "calls", kinds: ["new_call", "closing_soon", "cancelled"] },
    { key: "messages", kinds: ["message", "group_message"] },
  ],
};

/** "7 of 9 on": kinds on (always-on included) out of all the side's kinds. */
export function notificationCount(side: "venue" | "artist", muted: NotificationKind[]) {
  const all = notificationGroups[side].flatMap((g) => g.kinds);
  return { on: all.filter((k) => !muted.includes(k)).length, total: all.length };
}
