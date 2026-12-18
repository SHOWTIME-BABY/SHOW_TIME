// Plain module (no "use client"), so server code and fixtures can name a group chat too.

/**
 * A group chat's name (review 29 Nov 2026): the date first, then the night's name, or, when the
 * Call has no title, the acts with the headliner first (the last set in the running order).
 * "Tue 15 Sept · Indie concert", "Tue 15 Sept · The Low End, Les Marées".
 */
export function groupChatName(date: string, night: { title?: string; actsHeadlinerFirst: string[] }) {
  return `${date} · ${night.title?.trim() || night.actsHeadlinerFirst.join(", ")}`;
}
