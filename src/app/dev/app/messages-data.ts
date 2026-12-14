import "server-only";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { messagesCopy } from "@/i18n/app/messages";
import { groupChatCopy } from "@/i18n/app/group-chat";
import type { ArtistApplication, ArtistGroupChat, ArtistThread } from "@/components/artist-app/types";
import type { GroupChatItem, GroupChatPerson } from "@/components/showtime/group-chat";
import { groupChatName } from "@/components/showtime/group-chat-name";
import type { ApplicationStatus } from "@/components/showtime/status-badge";
import type { VenueGroupChat, VenueThread } from "@/components/venue-gig/gig-messages";
import { shortDate } from "@/components/artist-app/format";
import { artistPhotoUrls } from "./artist-data";
import type { VenueCallHeader } from "./booking-data";

// Messaging read from the database (sprint 5): a Call's private threads and its group chat for the
// venue, and the act's Inbox (its threads and the group chats of the nights it plays). Every read
// goes through the access rules as whoever is looking: a thread only reaches the venue and the act
// on that application, a group chat only the venue and the acts on the night's bill.

const locales = { en: enGB, fr };
const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
const hhmm = (time: string | null | undefined) => (time ? time.slice(0, 5) : undefined);
type Label = { slug: string; label_en: string; label_fr: string | null };
const label = (lang: Locale) => (row: Label) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);

/** A timestamp in the server's time, "YYYY-MM-DDTHH:mm:ss", the shape the artist screens sort and slice. */
const local = (iso: string) => format(parseISO(iso), "yyyy-MM-dd'T'HH:mm:ss");

/** A list row's time: "14:02" today, "Yesterday", "Mon" this week, then "12 Sept". */
function rowTime(iso: string, today: string, lang: Locale) {
  const days = differenceInCalendarDays(parseISO(today), parseISO(local(iso).slice(0, 10)));
  if (days <= 0) return format(parseISO(iso), "HH:mm");
  if (days === 1) return messagesCopy(lang).yesterday;
  if (days < 7) return format(parseISO(iso), "EEE", { locale: locales[lang] });
  return format(parseISO(iso), "d MMM", { locale: locales[lang] });
}

/** A message's time in a thread: "14:02" today, else "Mon 7 Sept 14:02". */
function messageTime(iso: string, today: string, lang: Locale) {
  return local(iso).slice(0, 10) === today ? format(parseISO(iso), "HH:mm") : `${shortDate(local(iso).slice(0, 10), lang)} ${format(parseISO(iso), "HH:mm")}`;
}

/** Above a group message when the day changes: "Today", "Yesterday", "Mon 7 Sept". */
function dayLabel(day: string, today: string, lang: Locale) {
  if (day === today) return lang === "fr" ? "Aujourd’hui" : "Today";
  if (day === format(addDays(parseISO(today), -1), "yyyy-MM-dd")) return messagesCopy(lang).yesterday;
  return shortDate(day, lang);
}

// ——— Acts, as message rows show them ———

type ActRow = { id: string; user_id: string; name: string; photos: string[]; home_city: string | null; artist_genres: { genre_tags: Label | null }[] };
type Act = { name: string; meta: string; photoSrc?: string };

/** Name, "Garage rock · Montreuil" and the first photo (a signed link) of each act. */
async function readActs(supabase: SupabaseClient, ids: string[], lang: Locale): Promise<Map<string, Act>> {
  if (!ids.length) return new Map();
  const { data, error } = await supabase.from("artist_profiles").select("id, user_id, name, photos, home_city, artist_genres(genre_tags(slug, label_en, label_fr))").in("id", ids);
  if (error) console.error("[messages] read the acts:", error.message);
  const rows = (data ?? []) as unknown as ActRow[];
  const covers = rows.flatMap((a) => a.photos.slice(0, 1));
  const signed = new Map(covers.map((path, i) => [path, i]));
  const urls = await artistPhotoUrls(supabase, covers);
  return new Map(
    rows.map((a) => {
      const genre = a.artist_genres[0]?.genre_tags;
      const photo = a.photos[0] ? urls[signed.get(a.photos[0])!] : null;
      return [a.id, { name: a.name, meta: [genre ? label(lang)(genre) : null, a.home_city].filter(Boolean).join(" · "), photoSrc: photo ?? undefined }];
    }),
  );
}

// ——— Private threads ———

type MessageRow = { id: string; application_id: string; sender: "venue" | "artist"; body: string; read_at: string | null; created_at: string };

async function readThreads(supabase: SupabaseClient, applicationIds: string[]) {
  const byApp = new Map<string, MessageRow[]>();
  if (!applicationIds.length) return byApp;
  const { data, error } = await supabase.from("messages").select("id, application_id, sender, body, read_at, created_at").in("application_id", applicationIds).order("created_at");
  if (error) console.error("[messages] read the threads:", error.message);
  for (const m of (data ?? []) as MessageRow[]) byApp.set(m.application_id, [...(byApp.get(m.application_id) ?? []), m]);
  return byApp;
}

// ——— Group chats ———

type ChatRow = { id: string; availability_id: string; sender_user_id: string; sender_artist_id: string | null; body: string; created_at: string };
type BillRow = { artist_id: string; set_order: number | null; set_time: string | null; created_at: string };

async function readChats(supabase: SupabaseClient, callIds: string[]) {
  const byCall = new Map<string, ChatRow[]>();
  if (!callIds.length) return byCall;
  const { data, error } = await supabase.from("gig_chat_messages").select("id, availability_id, sender_user_id, sender_artist_id, body, created_at").in("availability_id", callIds).order("created_at");
  if (error) console.error("[messages] read the group chats:", error.message);
  for (const m of (data ?? []) as ChatRow[]) byCall.set(m.availability_id, [...(byCall.get(m.availability_id) ?? []), m]);
  return byCall;
}

/** Where the viewer stopped reading each chat. */
async function readMarkers(supabase: SupabaseClient, callIds: string[]) {
  if (!callIds.length) return new Map<string, string>();
  const { data } = await supabase.from("gig_chat_reads").select("availability_id, last_read_at").in("availability_id", callIds);
  return new Map(((data ?? []) as { availability_id: string; last_read_at: string }[]).map((r) => [r.availability_id, r.last_read_at]));
}

/** The acts on each night's bill, in running order. */
async function readBills(supabase: SupabaseClient, callIds: string[]) {
  const byCall = new Map<string, BillRow[]>();
  if (!callIds.length) return byCall;
  const { data, error } = await supabase.from("bookings").select("availability_id, booking_artists(artist_id, set_order, set_time, created_at)").in("availability_id", callIds);
  if (error) console.error("[messages] read the bills:", error.message);
  for (const b of (data ?? []) as { availability_id: string; booking_artists: BillRow[] }[]) {
    byCall.set(b.availability_id, [...b.booking_artists].sort((x, y) => (x.set_order ?? 99) - (y.set_order ?? 99)));
  }
  return byCall;
}

/**
 * A group chat's messages and what happened between them ("Night Tram joined the lineup", from
 * when an act came on the bill after the chat started), oldest first.
 */
function chatItems(rows: ChatRow[], bill: BillRow[], me: string, author: (m: ChatRow) => GroupChatPerson, acts: Map<string, Act>, today: string, lang: Locale): GroupChatItem[] {
  const g = groupChatCopy(lang);
  const first = rows[0]?.created_at;
  type Timed = { at: string; item: GroupChatItem };
  const joined: Timed[] = first
    ? bill.filter((b) => b.created_at > first && acts.has(b.artist_id)).map((b) => ({ at: b.created_at, item: { type: "event", id: `joined-${b.artist_id}`, text: fill(g.joined, { name: acts.get(b.artist_id)!.name }) } }))
    : [];
  const messages: Timed[] = rows.map((m) => ({ at: m.created_at, item: { type: "message", id: m.id, author: author(m), mine: m.sender_user_id === me, body: m.body, time: format(parseISO(m.created_at), "HH:mm") } }));
  let lastDay = "";
  return [...messages, ...joined]
    .sort((a, b) => a.at.localeCompare(b.at))
    .map(({ at, item }) => {
      if (item.type !== "message") return item;
      const day = local(at).slice(0, 10);
      const withDay = day !== lastDay ? { ...item, day: dayLabel(day, today, lang) } : item;
      lastDay = day;
      return withDay;
    });
}

/** The chat's name: the date, then the night's own title, or the acts with the headliner (last set) first. */
function chatTitle(date: string, title: string | null | undefined, bill: BillRow[], acts: Map<string, Act>, lang: Locale) {
  return groupChatName(shortDate(date, lang), { title: title ?? undefined, actsHeadlinerFirst: [...bill].reverse().flatMap((b) => (acts.has(b.artist_id) ? [acts.get(b.artist_id)!.name] : [])) });
}

const unreadAfter = (rows: ChatRow[], me: string, marker: string | undefined) => rows.some((m) => m.sender_user_id !== me && (!marker || m.created_at > marker));

// ——— A Call's Messages tab, as its venue sees it ———

type AppRow = { id: string; artist_id: string; status: ApplicationStatus; venue_confirmed: boolean; artist_confirmed: boolean; note: string | null; created_at: string };

export type CallMessages = {
  threads: VenueThread[];
  noMessages: { name: string; href: string; photoSrc?: string }[];
  moreInApplicants: number;
  group: VenueGroupChat;
  /** The thread to open: the one asked for (?application=), else none (the newest). */
  selectedId?: string;
  /** Shortlisted acts that already said yes: the venue's Confirm puts them on the bill, so it's held a few seconds. */
  actConfirmed: string[];
};

/** Applicants shown as photos to write to first; the rest are "+N in Applicants". */
const STRIP = 8;

export async function readCallMessages(
  supabase: SupabaseClient,
  call: VenueCallHeader,
  me: string,
  lang: Locale,
  today: string,
  hrefs: { applicants: string; write: (applicationId: string) => string },
  selected?: string,
): Promise<CallMessages> {
  const t = messagesCopy(lang);
  const { data, error } = await supabase.from("applications").select("id, artist_id, status, venue_confirmed, artist_confirmed, note, created_at").eq("availability_id", call.id).order("created_at");
  if (error) console.error("[messages] read the applications:", error.message);
  const apps = (data ?? []) as AppRow[];
  const [threads, chats, bills, markers] = await Promise.all([readThreads(supabase, apps.map((a) => a.id)), readChats(supabase, [call.id]), readBills(supabase, [call.id]), readMarkers(supabase, [call.id])]);
  const bill = bills.get(call.id) ?? [];
  const chat = chats.get(call.id) ?? [];
  const acts = await readActs(supabase, [...new Set([...apps.map((a) => a.artist_id), ...chat.flatMap((m) => (m.sender_artist_id ? [m.sender_artist_id] : []))])], lang);
  const setAt = new Map(bill.map((b) => [b.artist_id, hhmm(b.set_time)]));

  const strip = (a: AppRow, name: string) => {
    const s = t.strip;
    if (a.status === "retained") return fill(a.venue_confirmed ? s.retainedYouConfirmed : a.artist_confirmed ? s.retainedTheyConfirmed : s.retained, { name });
    if (a.status === "accepted") return setAt.get(a.artist_id) ? fill(s.acceptedAt, { time: setAt.get(a.artist_id)! }) : s.accepted;
    return fill(s[a.status], { name });
  };

  // Conversations: every application with a message, plus the one the venue chose to write to.
  const wanted = apps.find((a) => a.id === selected);
  const list: VenueThread[] = apps
    .filter((a) => threads.get(a.id)?.length || a.id === wanted?.id)
    .map((a) => {
      const act = acts.get(a.artist_id) ?? { name: "", meta: "" };
      const rows = threads.get(a.id) ?? [];
      const last = rows.at(-1);
      return {
        id: a.id,
        act,
        status: a.status,
        strip: strip(a, act.name),
        time: last ? rowTime(last.created_at, today, lang) : "",
        unread: rows.some((m) => m.sender === "artist" && !m.read_at) && a.id !== selected,
        note: a.note ?? undefined,
        events: [{ before: 0, text: fill(t.applied, { date: shortDate(local(a.created_at).slice(0, 10), lang), name: act.name }) }],
        messages: rows.map((m) => ({ from: m.sender, text: m.body, time: messageTime(m.created_at, today, lang), seen: m.sender === "venue" ? Boolean(m.read_at) : undefined })),
        canConfirm: a.status === "retained" && !a.venue_confirmed,
        // can_send_message(): the venue writes at any stage but a withdrawn application.
        closed: a.status === "withdrawn" ? fill(t.withdrawnNote, { name: act.name }) : undefined,
        applicationHref: hrefs.applicants,
        lastAt: last?.created_at ?? "",
      };
    })
    .sort((x, y) => (x.id === wanted?.id ? -1 : y.id === wanted?.id ? 1 : y.lastAt.localeCompare(x.lastAt)))
    .map((th) => {
      const { lastAt, ...rest } = th;
      void lastAt;
      return rest;
    });

  // Applied, no messages yet (decision 21 Nov 2026): one tap opens an empty conversation.
  const silent = apps.filter((a) => ["pending", "retained", "accepted"].includes(a.status) && !threads.get(a.id)?.length && a.id !== wanted?.id);

  const onBill = bill.flatMap((b) => (acts.has(b.artist_id) ? [{ ...acts.get(b.artist_id)!, kind: "act" as const }] : []));
  const last = chat.at(-1);
  return {
    threads: list,
    noMessages: silent.slice(0, STRIP).map((a) => ({ name: acts.get(a.artist_id)?.name ?? "", photoSrc: acts.get(a.artist_id)?.photoSrc, href: hrefs.write(a.id) })),
    moreInApplicants: Math.max(0, silent.length - STRIP),
    group: {
      title: chatTitle(call.date, call.row.title, bill, acts, lang),
      acts: onBill.map(({ name, photoSrc, kind }) => ({ name, photoSrc, kind })),
      items: chatItems(chat, bill, me, (m) => (m.sender_artist_id ? { name: acts.get(m.sender_artist_id)?.name ?? "", kind: "act", photoSrc: acts.get(m.sender_artist_id)?.photoSrc } : { name: groupChatCopy(lang).you, kind: "venue" }), acts, today, lang),
      time: last ? rowTime(last.created_at, today, lang) : undefined,
      unread: unreadAfter(chat, me, markers.get(call.id)),
      cancelled: call.status === "cancelled",
    },
    selectedId: wanted?.id,
    actConfirmed: apps.filter((a) => a.status === "retained" && a.artist_confirmed && !a.venue_confirmed).map((a) => a.id),
  };
}

/** Unread conversations on a Call for its venue (the Messages tab's count): threads with an act's message not yet opened, plus the group chat. */
export async function unreadOnCall(supabase: SupabaseClient, callId: string, me: string) {
  const [{ data }, chats, markers] = await Promise.all([
    supabase.from("messages").select("application_id, applications!inner(availability_id)").eq("applications.availability_id", callId).eq("sender", "artist").is("read_at", null),
    readChats(supabase, [callId]),
    readMarkers(supabase, [callId]),
  ]);
  const threads = new Set(((data ?? []) as { application_id: string }[]).map((m) => m.application_id)).size;
  return threads + (unreadAfter(chats.get(callId) ?? [], me, markers.get(callId)) ? 1 : 0);
}

// ——— The act's Inbox ———

export type Inbox = {
  /** Every application (the screen lists those with messages and can open any of them). */
  threads: ArtistThread[];
  groups: ArtistGroupChat[];
  /** Group chat address ("group-<application id>") → its Call, to mark it read. */
  groupCalls: Record<string, string>;
};

/** The act's private threads and the group chats of the nights it's on the bill of (started by the venue). */
export async function readInbox(supabase: SupabaseClient, applications: ArtistApplication[], me: string, lang: Locale, today: string): Promise<Inbox> {
  const onBill = applications.filter((a) => a.status === "accepted");
  const callIds = onBill.map((a) => a.call.id);
  const [threads, chats, bills, markers] = await Promise.all([
    readThreads(supabase, applications.map((a) => a.id)),
    readChats(supabase, callIds),
    readBills(supabase, callIds),
    readMarkers(supabase, callIds),
  ]);
  const actIds = new Set<string>();
  for (const id of callIds) {
    for (const b of bills.get(id) ?? []) actIds.add(b.artist_id);
    for (const m of chats.get(id) ?? []) if (m.sender_artist_id) actIds.add(m.sender_artist_id);
  }
  const acts = await readActs(supabase, [...actIds], lang);
  const { data: mine } = await supabase.from("artist_profiles").select("id").eq("user_id", me);
  const myActs = new Set(((mine ?? []) as { id: string }[]).map((r) => r.id));

  const groups: ArtistGroupChat[] = onBill.flatMap((a) => {
    const rows = chats.get(a.call.id) ?? [];
    // The venue opens the chat with its first message; until then the acts don't see it.
    if (!rows.length) return [];
    const bill = bills.get(a.call.id) ?? [];
    const venue: GroupChatPerson = { name: a.call.venue.name, kind: "venue", photoSrc: a.call.venue.coverSrc };
    const others = bill.filter((b) => !myActs.has(b.artist_id) && acts.has(b.artist_id)).map((b) => ({ name: acts.get(b.artist_id)!.name, kind: "act" as const, photoSrc: acts.get(b.artist_id)!.photoSrc }));
    return [
      {
        id: `group-${a.id}`,
        applicationId: a.id,
        date: a.call.date,
        title: chatTitle(a.call.date, a.call.title, bill, acts, lang),
        people: [venue, ...others],
        items: chatItems(
          rows,
          bill,
          me,
          (m) => (m.sender_artist_id ? (myActs.has(m.sender_artist_id) ? { name: groupChatCopy(lang).you, kind: "act" } : { name: acts.get(m.sender_artist_id)?.name ?? "", kind: "act", photoSrc: acts.get(m.sender_artist_id)?.photoSrc }) : venue),
          acts,
          today,
          lang,
        ),
        lastAt: local(rows.at(-1)!.created_at),
        unread: unreadAfter(rows, me, markers.get(a.call.id)),
        cancelled: a.call.status === "cancelled",
      },
    ];
  });

  return {
    threads: applications.map((a) => ({
      application: a,
      messages: (threads.get(a.id) ?? []).map((m) => ({ id: m.id, sender: m.sender, body: m.body, at: local(m.created_at), read: Boolean(m.read_at) })),
    })),
    groups,
    groupCalls: Object.fromEntries(groups.map((g) => [g.id, applications.find((a) => a.id === g.applicationId)!.call.id])),
  };
}

/** The Gig page's line about the night's group chat, once the venue opened it. */
export async function gigChatLine(supabase: SupabaseClient, callId: string, me: string, lang: Locale, today: string) {
  const [chats, markers] = await Promise.all([readChats(supabase, [callId]), readMarkers(supabase, [callId])]);
  const rows = chats.get(callId) ?? [];
  const last = rows.at(-1);
  if (!last) return undefined;
  return {
    preview: last.sender_user_id === me ? fill(groupChatCopy(lang).youLine, { text: last.body }) : last.body,
    time: rowTime(last.created_at, today, lang),
    unread: unreadAfter(rows, me, markers.get(callId)),
  };
}
