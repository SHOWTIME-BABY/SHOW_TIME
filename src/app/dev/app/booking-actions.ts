"use server";

import { supabaseServer } from "@/lib/supabase/server";
import type { NewApplication } from "@/components/artist-app/types";
import type { Decision } from "@/components/applicants/review-applicants";
import type { ReviewApplication } from "@/components/applicants/types";
import { UUID, cleanSlugs, orNull, text } from "./validate";

// The booking loop (Phase 3, sprint 4), as the signed-in venue or act: applying, withdrawing,
// the venue's decisions in Applicants (with Undo), each side confirming, dropping out, and the
// night's running order, times and poster. Every status change goes through the database's own
// functions (apply_to_call, shortlist_application, confirm_application…), which check who is
// calling; this file only checks the shape of what arrives, since anyone can call a Server Action
// with anything. Dev only until the dev has reviewed sign-in.

export type BookingResult = { ok: true; status?: string } | { ok: false; error: BookingError };
export type BookingError =
  | "call_not_open"
  | "applications_closed"
  | "already_applied"
  | "lineup_full"
  | "not_shortlisted"
  | "call_cancelled"
  | "cannot_undo"
  | "gig_over"
  | "failed";

const KNOWN: BookingError[] = ["call_not_open", "applications_closed", "already_applied", "lineup_full", "not_shortlisted", "call_cancelled", "cannot_undo", "gig_over"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  return { supabase, user };
}

type Client = Awaited<ReturnType<typeof client>>["supabase"];

/** The database's refusal as a word the screens know ("lineup_full"), or "failed". Logged either way. */
function refused(step: string, error: { message: string }): { ok: false; error: BookingError } {
  console.error(`[booking] ${step}:`, error.message);
  return { ok: false, error: KNOWN.find((code) => error.message.includes(code)) ?? "failed" };
}

async function rpc(supabase: Client, step: string, fn: string, args: Record<string, unknown>): Promise<BookingResult> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) return refused(step, error);
  return { ok: true, status: typeof data === "string" ? data : undefined };
}

// ——— The act ———

/** Apply to a Call: the application, then who's coming and this night's changes to the act's needs. */
export async function applyToCall(application: NewApplication): Promise<BookingResult> {
  const callId = String(application?.availability_id);
  if (!UUID.test(callId)) return { ok: false, error: "failed" };
  const performingAs = (["full_band", "individual", "partial"] as const).find((p) => p === application.performing_as) ?? "full_band";
  const lineup = Array.isArray(application.lineup)
    ? application.lineup
        .slice(0, 20)
        .map((row) => ({ instrument: text(row?.instrument, 60), count: Number(row?.count) }))
        .filter((row) => row.instrument && Number.isInteger(row.count) && row.count > 0 && row.count <= 20)
    : null;
  const { supabase } = await client();
  const { data: appId, error } = await supabase.rpc("apply_to_call", {
    p_availability: callId,
    p_performing_as: performingAs,
    p_lineup: lineup?.length ? lineup : null,
    p_note: orNull(text(application.note, 500)),
  });
  if (error) return refused("apply", error);
  const id = String(appId);
  const { data: me } = await supabase.rpc("my_artist_id");
  const artistId = String(me);

  // Applying again after withdrawing reuses the application: start from a clean "who's coming".
  await supabase.from("application_members").delete().eq("application_id", id);
  await supabase.from("application_need_changes").delete().eq("application_id", id);

  const members = (Array.isArray(application.members) ? application.members : []).filter((m) => UUID.test(String(m))).slice(0, 20);
  if (members.length) {
    // Only this act's members: the database refuses anyone else's (foreign key on member + act).
    const { error: memberError } = await supabase.from("application_members").insert(members.map((m) => ({ application_id: id, artist_id: artistId, member_id: m })));
    if (memberError) console.error("[booking] save who's coming:", memberError.message);
  }
  const changes = (Array.isArray(application.need_changes) ? application.need_changes : []).slice(0, 50);
  const slugs = cleanSlugs(changes.map((c) => c?.slug), 50);
  if (slugs.length) {
    const { data: tags } = await supabase.from("equipment_tags").select("id, slug").in("slug", slugs);
    const idOf = new Map((tags ?? []).map((t) => [t.slug as string, t.id as number]));
    const rows = changes.flatMap((c) => (idOf.has(c.slug) && (c.change === "add" || c.change === "remove") ? [{ application_id: id, artist_id: artistId, equipment_tag_id: idOf.get(c.slug)!, change: c.change }] : []));
    if (rows.length) {
      const { error: needError } = await supabase.from("application_need_changes").insert(rows);
      if (needError) console.error("[booking] save the night's needs:", needError.message);
    }
  }
  return { ok: true, status: "pending" };
}

/** Withdraw an application that isn't confirmed yet (pending or shortlisted). */
export async function withdrawApplication(applicationId: string): Promise<BookingResult> {
  if (!UUID.test(String(applicationId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  return rpc(supabase, "withdraw", "withdraw_application", { p_application: applicationId });
}

/** The act says yes to a slot (Confirm availability). "accepted" once the venue has said yes too. */
export async function confirmMySide(applicationId: string): Promise<BookingResult> {
  if (!UUID.test(String(applicationId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  return rpc(supabase, "confirm", "confirm_application", { p_application: applicationId });
}

const REASONS = ["illness", "member_unavailable", "double_booked", "other"] as const;

/** Leave a confirmed gig, with a reason and a message to the venue (decision 23 Nov 2026). */
export async function dropOut(drop: { applicationId: string; reason: string; message: string }): Promise<BookingResult> {
  const reason = REASONS.find((r) => r === drop?.reason);
  const message = text(drop?.message, 1000);
  if (!UUID.test(String(drop?.applicationId)) || !reason || !message) return { ok: false, error: "failed" };
  const { supabase } = await client();
  return rpc(supabase, "drop out", "drop_out_of_gig", { p_application: drop.applicationId, p_reason: reason, p_message: message });
}

/** An act on the bill recommends another act for an open slot; the venue reviews it first. */
export async function recommendAct(callId: string, artistId: string): Promise<BookingResult> {
  if (!UUID.test(String(callId)) || !UUID.test(String(artistId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  return rpc(supabase, "recommend", "recommend_artist", { p_availability: callId, p_artist: artistId });
}

// ——— The venue ———

/**
 * One decision in Applicants, from the application as it was (`before`) to what the screen did.
 * Undo sends the state to go back to; the database only allows going back to where it was.
 */
export async function decide(decision: Decision, applicationId: string, before: Pick<ReviewApplication, "status" | "venueConfirmed">): Promise<BookingResult> {
  if (!UUID.test(String(applicationId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const p = { p_application: applicationId };
  switch (decision) {
    case "shortlist":
      // From Not selected, shortlisting is undoing the decline, then shortlisting as usual (the act is told).
      if (before?.status === "declined") {
        const back = await rpc(supabase, "un-decline", "undo_decline", p);
        if (!back.ok) return back;
      }
      return rpc(supabase, "shortlist", "shortlist_application", p);
    case "not_selected":
      return rpc(supabase, "decline", "decline_application", p);
    case "confirm":
      return rpc(supabase, "confirm", "confirm_application", p);
    case "undo": {
      // `before` is where the application goes back to. Read where it is now to pick the step.
      const { data } = await supabase.from("applications").select("status, venue_confirmed").eq("id", applicationId).maybeSingle();
      const now = data as { status: string; venue_confirmed: boolean } | null;
      if (!now) return { ok: false, error: "failed" };
      if (now.status === "declined") {
        const back = await rpc(supabase, "undo not selected", "undo_decline", { ...p, p_shortlisted: before?.status === "retained" });
        // The venue's earlier offer isn't restored by undo_decline: offer again.
        if (back.ok && before?.status === "retained" && before.venueConfirmed) return rpc(supabase, "offer again", "confirm_application", p);
        return back;
      }
      if (now.status === "retained" && before?.status === "pending") return rpc(supabase, "undo shortlist", "undo_shortlist", p);
      if (now.status === "retained" && before?.status === "declined") {
        const back = await rpc(supabase, "undo shortlist", "undo_shortlist", p);
        return back.ok ? rpc(supabase, "decline again", "decline_application", p) : back;
      }
      if (now.status === "retained" && now.venue_confirmed && before?.status === "retained" && !before.venueConfirmed) return rpc(supabase, "undo offer", "withdraw_offer", p);
      if (now.status === "pending" && before?.status === "declined") return rpc(supabase, "decline again", "decline_application", p);
      return { ok: false, error: "cannot_undo" };
    }
    default:
      return { ok: false, error: "failed" };
  }
}

/** Acts wanted on one of the venue's Calls (Raise to N when confirming; Go with N after a drop-out). */
export async function setActsWanted(callId: string, count: number): Promise<BookingResult> {
  if (!UUID.test(String(callId)) || !Number.isInteger(count) || count < 1 || count > 20) return { ok: false, error: "failed" };
  const { supabase } = await client();
  // The access rules only let the venue change its own Calls; the database refuses fewer than the confirmed acts.
  const { data, error } = await supabase.from("availabilities").update({ desired_artist_count: count }).eq("id", callId).neq("status", "cancelled").select("id");
  if (error) return refused("acts wanted", error);
  return data?.length ? { ok: true } : { ok: false, error: "failed" };
}

/** The acts on the bill in their new running order (BookingArtist ids). Each slot keeps its time. */
export async function setRunningOrder(callId: string, order: string[]): Promise<BookingResult> {
  if (!UUID.test(String(callId)) || !Array.isArray(order) || !order.every((id) => UUID.test(String(id)))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data, error } = await supabase.from("bookings").select("id, booking_artists(id, set_time, set_order)").eq("availability_id", callId).maybeSingle();
  if (error || !data) return error ? refused("read the lineup", error) : { ok: false, error: "failed" };
  const lineup = ((data as { booking_artists: { id: string; set_time: string | null; set_order: number | null }[] }).booking_artists ?? []).sort((a, b) => (a.set_order ?? 99) - (b.set_order ?? 99));
  if (order.length !== lineup.length || !lineup.every((l) => order.includes(l.id))) return { ok: false, error: "failed" };
  const slotTimes = lineup.map((l) => l.set_time);
  for (const [i, id] of order.entries()) {
    // Only the venue may write these columns (access rules); an act's update changes nothing.
    const { error: moveError } = await supabase.from("booking_artists").update({ set_order: i + 1, set_time: slotTimes[i] }).eq("id", id);
    if (moveError) return refused("move an act", moveError);
  }
  return { ok: true };
}

/** Set and soundcheck times for each act on the bill ("" clears one). */
export async function setTimes(callId: string, times: { id: string; setTime: string; soundcheck: string; setLength?: number }[]): Promise<BookingResult> {
  if (!UUID.test(String(callId)) || !Array.isArray(times) || times.length > 20) return { ok: false, error: "failed" };
  const clean = (t: unknown) => (typeof t === "string" && TIME.test(t) ? t : t === "" ? null : undefined);
  // An act's own set length (decision 15 Dec 2026): 5–600 minutes, or none.
  const length = (n: unknown) => (n === undefined || n === null ? null : Number.isInteger(n) && (n as number) >= 5 && (n as number) <= 600 ? (n as number) : undefined);
  const rows = times.map((t) => ({ id: String(t?.id), set_time: clean(t?.setTime), soundcheck_time: clean(t?.soundcheck), set_length_minutes: length(t?.setLength), withLength: t?.setLength !== undefined }));
  if (rows.some((r) => !UUID.test(r.id) || r.set_time === undefined || r.soundcheck_time === undefined || r.set_length_minutes === undefined)) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data: booking } = await supabase.from("bookings").select("id").eq("availability_id", callId).maybeSingle();
  if (!booking) return { ok: false, error: "failed" };
  for (const r of rows) {
    const change = { set_time: r.set_time, soundcheck_time: r.soundcheck_time, ...(r.withLength ? { set_length_minutes: r.set_length_minutes } : {}) };
    const { data, error } = await supabase.from("booking_artists").update(change).eq("id", r.id).eq("booking_id", booking.id).select("id");
    if (error) return refused("set the times", error);
    if (!data?.length) return { ok: false, error: "failed" };
  }
  return { ok: true };
}

/** The venue offers the slot to a recommended act (it starts shortlisted, the venue's side
 *  confirmed) or ignores the recommendation. `id` is "rec:<recommendation id>". */
export async function reviewRecommendation(id: string, offer: boolean): Promise<BookingResult> {
  const recId = String(id).replace(/^rec:/, "");
  if (!UUID.test(recId)) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { error } = await supabase.rpc("review_recommendation", { p_recommendation: recId, p_approve: offer === true });
  return error ? refused("review the recommendation", error) : { ok: true };
}

/** The poster an act on the bill would change on this Date: its own with one poster per act, else
 *  the night's (the access rules decide whether it may). */
async function myPosterPath(supabase: Awaited<ReturnType<typeof client>>["supabase"], callId: string): Promise<string | null> {
  const { data } = await supabase.from("availabilities").select("poster_path, poster_per_act").eq("id", callId).maybeSingle();
  const row = data as { poster_path: string | null; poster_per_act: boolean } | null;
  if (!row?.poster_per_act) return row?.poster_path ?? null;
  const { data: me } = await supabase.rpc("my_artist_id");
  const { data: mine } = await supabase.from("booking_artists").select("poster_path, bookings!inner(availability_id)").eq("bookings.availability_id", callId).eq("artist_id", me as string).maybeSingle();
  return (mine as { poster_path: string | null } | null)?.poster_path ?? null;
}

/** An act on the bill adds the concert's poster while there is none (decision 15 Dec 2026). The
 *  file is already in posters/<Call id>/; add_call_poster() checks it and records it on the Date. */
export async function addCallPoster(callId: string, path: string): Promise<BookingResult> {
  const file = text(path, 300);
  if (!UUID.test(String(callId)) || !/^[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/.test(file) || !file.startsWith(`${callId}/`) || file.includes("..")) return { ok: false, error: "failed" };
  const { supabase } = await client();
  // Replacing: the old file goes first, while the Date still points to it (the rule that lets an
  // act delete only a poster it may change checks that), so nothing stays in storage. 15 Dec 2026.
  const previous = await myPosterPath(supabase, callId);
  if (previous && previous !== file) await supabase.storage.from("posters").remove([previous]);
  const { error } = await supabase.rpc("add_call_poster", { p_availability: callId, p_path: file });
  return error ? refused("add the poster", error) : { ok: true };
}

/** Shares the running order with the acts on the bill (decision 15 Dec 2026). */
export async function shareRunningOrder(callId: string): Promise<BookingResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { error } = await supabase.rpc("share_running_order", { p_availability: callId });
  return error ? refused("share the running order", error) : { ok: true };
}

/** Keeps a concert's times as the venue's usual ones (decision 15 Dec 2026), from the times window. */
export async function keepUsualTimes(callId: string): Promise<BookingResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase, user } = await client();
  const { data: call } = await supabase.from("availabilities").select("load_in_time, doors_time, end_time, set_length_minutes, headliner_set_length_minutes, bookings(booking_artists(set_time, soundcheck_time, set_order))").eq("id", callId).maybeSingle();
  if (!call) return { ok: false, error: "failed" };
  const c = call as unknown as { load_in_time: string | null; doors_time: string | null; end_time: string | null; set_length_minutes: number | null; headliner_set_length_minutes: number | null; bookings: { booking_artists: { set_time: string | null; soundcheck_time: string | null; set_order: number | null }[] } | null };
  const hm = (t: string | null) => (t ? t.slice(0, 5) : "");
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const lineup = (c.bookings?.booking_artists ?? []).filter((l) => l.set_time).sort((a, b) => (a.set_order ?? 99) - (b.set_order ?? 99));
  // Time between acts and soundcheck length, read off this concert where it says enough.
  const gap = lineup.length > 1 && c.set_length_minutes ? minutes(hm(lineup[1].set_time)) - minutes(hm(lineup[0].set_time)) - c.set_length_minutes : null;
  const checks = lineup.map((l) => l.soundcheck_time).filter(Boolean).map((t) => minutes(hm(t))).sort((a, b) => a - b);
  const check = checks.length > 1 ? checks[1] - checks[0] : null;
  const usual = {
    loadIn: hm(c.load_in_time),
    doors: hm(c.doors_time),
    curfew: hm(c.end_time),
    setLength: c.set_length_minutes ? String(c.set_length_minutes) : "",
    headliner: c.headliner_set_length_minutes ? String(c.headliner_set_length_minutes) : "",
    changeover: gap && gap > 0 && gap < 120 ? String(gap) : "",
    soundcheck: check && check > 0 && check < 120 ? String(check) : "",
  };
  const { data, error } = await supabase.from("venue_profiles").update({ usual_times: usual }).eq("user_id", user.id).select("id");
  if (error) return refused("keep the usual times", error);
  return data?.length ? { ok: true } : { ok: false, error: "failed" };
}

/** One poster per act, or one for the night (the venue's switch on « Communication », 15 Dec 2026). */
export async function setPosterPerAct(callId: string, on: boolean): Promise<BookingResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data, error } = await supabase.from("availabilities").update({ poster_per_act: on === true }).eq("id", callId).select("id");
  if (error) return refused("switch the posters", error);
  return data?.length ? { ok: true } : { ok: false, error: "failed" };
}

/** The venue removes the night's poster, or one act's (lineupId), without replacing it. */
export async function removePoster(callId: string, lineupId?: string): Promise<BookingResult> {
  if (!UUID.test(String(callId)) || (lineupId !== undefined && !UUID.test(String(lineupId)))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const table = lineupId ? "booking_artists" : "availabilities";
  const id = lineupId ?? callId;
  const { data: old } = await supabase.from(table).select("poster_path").eq("id", id).maybeSingle();
  const clear = lineupId ? { poster_path: null } : { poster_path: null, poster_added_by: null };
  const { data, error } = await supabase.from(table).update(clear).eq("id", id).select("id");
  if (error) return refused("remove the poster", error);
  if (!data?.length) return { ok: false, error: "failed" };
  const previous = (old as { poster_path: string | null } | null)?.poster_path;
  if (previous) await supabase.storage.from("posters").remove([previous]);
  return { ok: true };
}

/** An act on the bill removes the poster it may change: the night's when an act added it, or its
 *  own with one poster per act. The file goes first (the rule checks the Date still points to it). */
export async function removeMyPoster(callId: string): Promise<BookingResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data: call } = await supabase.from("availabilities").select("id").eq("id", callId).maybeSingle();
  if (!call) return { ok: false, error: "failed" };
  const path = await myPosterPath(supabase, callId);
  if (path) {
    const { data: gone, error } = await supabase.storage.from("posters").remove([path]);
    if (error || !gone?.length) return { ok: false, error: "failed" };
  }
  const { error } = await supabase.rpc("remove_call_poster", { p_availability: callId });
  return error ? refused("remove the poster", error) : { ok: true };
}

/** Only the venue adds posters, or the acts on the bill can too (the default). */
export async function setPostersVenueOnly(callId: string, on: boolean): Promise<BookingResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data, error } = await supabase.from("availabilities").update({ posters_venue_only: on === true }).eq("id", callId).select("id");
  if (error) return refused("switch who adds posters", error);
  return data?.length ? { ok: true } : { ok: false, error: "failed" };
}

/** The poster the venue just uploaded for one act on the bill (its booking_artists row). */
export async function setActPoster(callId: string, lineupId: string, path: string): Promise<BookingResult> {
  const file = text(path, 300);
  if (!UUID.test(String(callId)) || !UUID.test(String(lineupId)) || !file.startsWith(`${callId}/`) || !/^[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/.test(file) || file.includes("..")) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data: old } = await supabase.from("booking_artists").select("poster_path").eq("id", lineupId).maybeSingle();
  const { data, error } = await supabase.from("booking_artists").update({ poster_path: file }).eq("id", lineupId).select("id");
  if (error) return refused("save the act's poster", error);
  if (!data?.length) return { ok: false, error: "failed" };
  const previous = (old as { poster_path: string | null } | null)?.poster_path;
  if (previous && previous !== file) await supabase.storage.from("posters").remove([previous]);
  return { ok: true };
}

/** The poster the venue just uploaded (posters/<Call id>/…) becomes the night's poster. */
export async function setPoster(callId: string, path: string): Promise<BookingResult> {
  const file = text(path, 300);
  if (!UUID.test(String(callId)) || !file.startsWith(`${callId}/`) || !/^[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/.test(file) || file.includes("..")) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { data: old } = await supabase.from("availabilities").select("poster_path").eq("id", callId).maybeSingle();
  const { data, error } = await supabase.from("availabilities").update({ poster_path: file }).eq("id", callId).select("id");
  if (error) return refused("save the poster", error);
  if (!data?.length) return { ok: false, error: "failed" };
  const previous = (old as { poster_path: string | null } | null)?.poster_path;
  if (previous && previous !== file) await supabase.storage.from("posters").remove([previous]);
  return { ok: true };
}

/** "Ask {name} to add it": the comm kit's request, as a message in the act's thread. */
export async function askForKit(applicationId: string, message: string): Promise<BookingResult> {
  const body = text(message, 4000);
  if (!UUID.test(String(applicationId)) || !body) return { ok: false, error: "failed" };
  const { supabase, user } = await client();
  const { error } = await supabase.from("messages").insert({ application_id: applicationId, sender: "venue", sender_user_id: user.id, body });
  return error ? refused("ask for the kit", error) : { ok: true };
}
