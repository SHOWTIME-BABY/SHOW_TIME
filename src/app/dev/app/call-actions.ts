"use server";

import { supabaseServer } from "@/lib/supabase/server";
import type { NewCall } from "@/components/post-call/post-call-form";
import { UUID, cleanSlugs, orNull, text } from "./validate";

// Posting, editing and cancelling a venue's Calls (Phase 2, sprint 3), as the signed-in venue:
// the access rules (RLS) decide which Calls it may write, and the database keeps the rest (pay
// fields, status, one Call per night). This file checks the shape of what arrives, since anyone
// can call a Server Action with anything. Dev only until the dev has reviewed sign-in.

export type CallResult = { ok: true; ids: string[] } | { ok: false; error: "taken" | "failed"; dates?: string[] };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const PAY_TYPES = ["fixed_rate", "door_split", "other"] as const;
const PAY_TIMINGS = ["on_the_night", "after_the_night"] as const;
const AUDIENCES = ["30_to_70", "70_to_150", "over_150"] as const;
const PHONE = /^\+?[\d\s.()-]{6,40}$/;

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { data: venueId, error } = await supabase.rpc("my_venue_id");
  if (error || !venueId) {
    console.error("[calls] find the venue:", error?.message);
    throw new Error("Couldn't find the venue");
  }
  return { supabase, venueId: venueId as string };
}

type Client = Awaited<ReturnType<typeof client>>["supabase"];
const today = () => new Date().toISOString().slice(0, 10);
const oneOf = <T extends string>(list: readonly T[], value: unknown): T | null => (list.includes(value as T) ? (value as T) : null);

/** One Call's columns from the form, checked; null when it can't be saved as sent. The night contact is added once it's saved. */
function callColumns(call: NewCall, { allowPast = false } = {}) {
  const date = text(call?.date, 10);
  if (!DAY.test(date) || Number.isNaN(Date.parse(date)) || (!allowPast && date < today())) return null;
  const doors = text(call.doors_time, 5);
  if (!TIME.test(doors)) return null;
  const loadIn = text(call.load_in_time, 5);
  const payType = oneOf(PAY_TYPES, call.pay_type);
  if (!payType) return null;
  const amount = Number(call.pay_amount);
  const split = Number(call.door_split_artist_percent);
  if (payType === "fixed_rate" && !(Number.isFinite(amount) && amount >= 0 && amount < 100000)) return null;
  if (payType === "door_split" && !(Number.isInteger(split) && split >= 0 && split <= 100)) return null;
  const setLength = Number(call.set_length_minutes);
  const headliner = Number(call.headliner_set_length_minutes);
  const acts = Number(call.desired_artist_count);
  if (!(Number.isInteger(acts) && acts >= 1 && acts <= 20)) return null;

  // Applications close before the night (the form offers no later day); none = open until the date.
  let closeAt: string | null = null;
  if (call.applications_close_at) {
    const close = new Date(text(call.applications_close_at, 40));
    if (Number.isNaN(close.getTime()) || close.getTime() > Date.parse(`${date}T23:59:59Z`) + 14 * 3600_000) return null;
    closeAt = close.toISOString();
  }

  return {
    date,
    title: orNull(text(call.title, 80)),
    load_in_time: TIME.test(loadIn) ? loadIn : null,
    doors_time: doors,
    set_length_minutes: Number.isInteger(setLength) && setLength >= 5 && setLength <= 600 ? setLength : null,
    // Several acts: headliner and openers (with the headliner's length) or co-plateau (decision 15 Dec 2026).
    set_format: acts > 1 ? oneOf(["roles", "coplateau"] as const, call.set_format) : null,
    headliner_set_length_minutes: acts > 1 && call.set_format === "roles" && Number.isInteger(headliner) && headliner >= 5 && headliner <= 600 ? headliner : null,
    pay_type: payType,
    pay_amount: payType === "fixed_rate" ? Math.round(amount * 100) / 100 : null,
    door_split_artist_percent: payType === "door_split" ? split : null,
    pay_timing: payType === "other" ? null : oneOf(PAY_TIMINGS, call.pay_timing),
    perks: (Array.isArray(call.perks) ? call.perks : []).map((p) => text(p, 80)).filter(Boolean).slice(0, 10),
    desired_artist_count: acts,
    min_audience: oneOf(AUDIENCES, call.min_audience),
    description: orNull(text(call.description, 2000)),
    applications_close_at: closeAt,
  };
}

/** The contact for the night: a saved one of this venue, a new one saved first, or none. */
async function nightContact(supabase: Client, venueId: string, choice: NewCall["night_contact"]): Promise<string | null> {
  if (!choice) return null;
  if ("id" in choice) {
    if (!UUID.test(String(choice.id))) return null;
    // The database also refuses another venue's contact (availabilities_night_contact_fk).
    return String(choice.id);
  }
  const name = text(choice.name, 120);
  const phone = text(choice.phone, 40);
  if (!name || !PHONE.test(phone)) return null;
  const { data, error } = await supabase.from("venue_contacts").insert({ venue_id: venueId, name, role: orNull(text(choice.role, 80)), phone }).select("id").single();
  if (error) {
    console.error("[calls] save the new contact:", error.message);
    throw new Error("Couldn't save the contact");
  }
  return data.id as string;
}

/** Genre ids for the picked slugs. Null when they couldn't be read: never treat that as "no genres". */
async function genreIds(supabase: Client, slugs: unknown): Promise<number[] | null> {
  const wanted = cleanSlugs(slugs, 20);
  if (!wanted.length) return [];
  const { data, error } = await supabase.from("genre_tags").select("id").in("slug", wanted);
  if (error) {
    console.error("[calls] read genres:", error.message);
    return null;
  }
  return (data ?? []).map((g) => g.id as number);
}

/** Removes a contact just saved for a Call that then couldn't be posted, so a retry doesn't add it twice. */
async function forgetNewContact(supabase: Client, venueId: string, contactId: string | null, choice: NewCall["night_contact"]) {
  if (!contactId || !choice || "id" in choice) return;
  const { error } = await supabase.from("venue_contacts").delete().eq("id", contactId).eq("venue_id", venueId);
  if (error) console.error("[calls] remove the unused contact:", error.message);
}

/** The venue profile's load-in note, edited in Post a Call and saved back (decision 26 Nov 2026). */
async function saveLoadInNotes(supabase: Client, venueId: string, notes: unknown) {
  const { error } = await supabase.from("venue_profiles").update({ load_in_notes: orNull(text(notes, 300)) }).eq("id", venueId);
  if (error) console.error("[calls] save the load-in note:", error.message);
}

/** « Save contact » in Post a Call: a new contact for this venue, saved before the Call is. */
export async function saveContact(contact: { name: string; role: string | null; phone: string }): Promise<{ id: string; name: string; role?: string; phone: string } | null> {
  if (!contact || typeof contact !== "object" || "id" in contact) return null;
  const { supabase, venueId } = await client();
  const id = await nightContact(supabase, venueId, contact).catch(() => null);
  if (!id) return null;
  return { id, name: text(contact.name, 120), role: orNull(text(contact.role, 80)) ?? undefined, phone: text(contact.phone, 40) };
}

const isTaken = (error: { code?: string; message: string }) => error.code === "23505" && error.message.includes("one_per_night");

/** Publish: one Call per chosen night, all at once. */
export async function postCalls(calls: NewCall[], venue: { load_in_notes: string | null }): Promise<CallResult> {
  const { supabase, venueId } = await client();
  const list = (Array.isArray(calls) ? calls : []).slice(0, 60);
  if (!list.length) return { ok: false, error: "failed" };

  // Check every night and read the genres before saving anything, so a refused Publish leaves
  // nothing behind. The form sends the same contact and genres for every night.
  const checked = list.map((c) => callColumns(c));
  if (checked.some((r) => !r)) return { ok: false, error: "failed" };
  const dates = checked.map((r) => r!.date);
  if (new Set(dates).size !== dates.length) return { ok: false, error: "failed" };
  const genres = await genreIds(supabase, list[0].genres);
  if (!genres) return { ok: false, error: "failed" };

  const choice = list[0].night_contact;
  const contactId = await nightContact(supabase, venueId, choice);
  const { data, error } = await supabase
    .from("availabilities")
    .insert(checked.map((r) => ({ ...r!, night_contact_id: contactId, venue_id: venueId })))
    .select("id, date");
  if (error) {
    await forgetNewContact(supabase, venueId, contactId, choice);
    if (isTaken(error)) {
      const { data: live } = await supabase.from("availabilities").select("date").eq("venue_id", venueId).neq("status", "cancelled").in("date", dates);
      return { ok: false, error: "taken", dates: (live ?? []).map((r) => r.date as string) };
    }
    console.error("[calls] post:", error.message);
    return { ok: false, error: "failed" };
  }

  const ids = (data ?? []).map((r) => r.id as string);
  if (genres.length) {
    const { error: genreError } = await supabase.from("availability_genres").insert(ids.flatMap((id) => genres.map((g) => ({ availability_id: id, genre_tag_id: g }))));
    if (genreError) {
      // Calls can't be deleted (they're cancelled), so take back what was just posted.
      console.error("[calls] save genres:", genreError.message);
      await supabase.from("availabilities").update({ status: "cancelled" }).in("id", ids);
      await forgetNewContact(supabase, venueId, contactId, choice);
      return { ok: false, error: "failed" };
    }
  }
  await saveLoadInNotes(supabase, venueId, venue?.load_in_notes);
  return { ok: true, ids };
}

/** Save changes to one Call (the form in edit mode sends a single night). */
export async function editCall(id: string, call: NewCall, venue: { load_in_notes: string | null }): Promise<CallResult> {
  if (!UUID.test(String(id))) return { ok: false, error: "failed" };
  const { supabase, venueId } = await client();
  const { data: before, error: readError } = await supabase.from("availabilities").select("id, date, status, availability_genres(genre_tag_id)").eq("id", id).eq("venue_id", venueId).maybeSingle();
  if (readError || !before || before.status === "cancelled") {
    if (readError) console.error("[calls] read the Call:", readError.message);
    return { ok: false, error: "failed" };
  }

  // A night already past can be kept as it is, not moved to another past day.
  const checked = callColumns(call, { allowPast: call?.date === before.date });
  if (!checked) return { ok: false, error: "failed" };
  const wanted = await genreIds(supabase, call.genres);
  if (!wanted) return { ok: false, error: "failed" };

  // Order: new genres, then the Call itself, then the dropped genres. A failure before the Call is
  // saved changes nothing the venue would notice (added genres are taken back), so "failed" means
  // the edit didn't happen.
  const had = (before.availability_genres as { genre_tag_id: number }[]).map((g) => g.genre_tag_id);
  const added = wanted.filter((g) => !had.includes(g));
  const dropped = had.filter((g) => !wanted.includes(g));
  const takeBackAdded = async () => {
    if (added.length) await supabase.from("availability_genres").delete().eq("availability_id", id).in("genre_tag_id", added);
  };
  if (added.length) {
    const { error: addError } = await supabase.from("availability_genres").insert(added.map((g) => ({ availability_id: id, genre_tag_id: g })));
    if (addError) {
      console.error("[calls] add genres:", addError.message);
      return { ok: false, error: "failed" };
    }
  }

  const choice = call?.night_contact;
  let contactId: string | null;
  try {
    contactId = await nightContact(supabase, venueId, choice);
  } catch {
    await takeBackAdded();
    return { ok: false, error: "failed" };
  }
  const { error } = await supabase.from("availabilities").update({ ...checked, night_contact_id: contactId }).eq("id", id).eq("venue_id", venueId);
  if (error) {
    await takeBackAdded();
    await forgetNewContact(supabase, venueId, contactId, choice);
    if (isTaken(error)) return { ok: false, error: "taken", dates: [checked.date] };
    console.error("[calls] edit:", error.message);
    return { ok: false, error: "failed" };
  }

  if (dropped.length) {
    const { error: dropError } = await supabase.from("availability_genres").delete().eq("availability_id", id).in("genre_tag_id", dropped);
    // The edit is saved; a genre that stayed behind shows up again in the form, so it's logged only.
    if (dropError) console.error("[calls] remove genres:", dropError.message);
  }
  await saveLoadInNotes(supabase, venueId, venue?.load_in_notes);
  return { ok: true, ids: [id] };
}

/** Cancel a night. It can't be undone; artists who applied are told (notifications trigger). */
export async function cancelCall(id: string): Promise<CallResult> {
  if (!UUID.test(String(id))) return { ok: false, error: "failed" };
  const { supabase, venueId } = await client();
  const { data, error } = await supabase.from("availabilities").update({ status: "cancelled" }).eq("id", id).eq("venue_id", venueId).select("id");
  if (error || !data?.length) {
    if (error) console.error("[calls] cancel:", error.message);
    return { ok: false, error: "failed" };
  }
  return { ok: true, ids: [id] };
}
