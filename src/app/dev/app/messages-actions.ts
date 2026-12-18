"use server";

import { supabaseServer } from "@/lib/supabase/server";
import type { MessageError } from "@/i18n/app/messages";
import { UUID, text } from "./validate";

// Messaging (sprint 5), as the signed-in venue or act: a private message in an application's
// thread, a message in a night's group chat, and marking either as read. The access rules decide
// who may write where (can_send_message(), can_write_gig_chat()); this file only checks the shape
// of what arrives, since anyone can call a Server Action with anything, and writes only the columns
// a message may set (security rule of 12 Dec 2026: the database stamps the id and the time).
// Dev only until the dev has reviewed sign-in.

export type MessageResult = { ok: true } | { ok: false; error: MessageError };

const MAX = 4000;

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  // Which side the sender writes from comes from their profile, never from the screen.
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const role = (profile as { role: "venue" | "artist" | null } | null)?.role ?? null;
  return { supabase, user, role };
}

/** A refused write: the access rules said no (row-level security), or something else went wrong. */
function refused(step: string, error: { message: string; code?: string }): MessageResult {
  console.error(`[messages] ${step}:`, error.message);
  return { ok: false, error: error.code === "42501" || error.message.includes("row-level security") ? "not_allowed" : "failed" };
}

/** A message in an application's private thread, from whichever side the sender is. */
export async function sendMessage(applicationId: string, message: string): Promise<MessageResult> {
  const body = text(message, MAX);
  if (!UUID.test(String(applicationId)) || !body) return { ok: false, error: "failed" };
  const { supabase, user, role } = await client();
  if (!role) return { ok: false, error: "not_allowed" };
  const { error } = await supabase.from("messages").insert({ application_id: applicationId, sender: role, sender_user_id: user.id, body });
  if (error) return refused("send", error);
  // Replying means the other side's messages were read.
  await supabase.rpc("mark_thread_read", { p_application: applicationId });
  return { ok: true };
}

/** A message in a night's group chat: the venue's (its first one opens the chat) or an act's on the bill. */
export async function sendGroupMessage(callId: string, message: string): Promise<MessageResult> {
  const body = text(message, MAX);
  if (!UUID.test(String(callId)) || !body) return { ok: false, error: "failed" };
  const { supabase, user, role } = await client();
  if (!role) return { ok: false, error: "not_allowed" };
  let artistId: string | null = null;
  if (role === "artist") {
    const { data } = await supabase.rpc("my_artist_id");
    if (!data) return { ok: false, error: "not_allowed" };
    artistId = String(data);
  }
  const { error } = await supabase.from("gig_chat_messages").insert({ availability_id: callId, sender_user_id: user.id, sender_artist_id: artistId, body });
  if (error) return refused("send to the group", error);
  await supabase.rpc("mark_gig_chat_read", { p_availability: callId });
  return { ok: true };
}

/** The other side's messages in this thread are read (they see "Seen"). */
export async function markThreadRead(applicationId: string): Promise<MessageResult> {
  if (!UUID.test(String(applicationId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { error } = await supabase.rpc("mark_thread_read", { p_application: applicationId });
  return error ? refused("mark read", error) : { ok: true };
}

/** The group chat is read up to now. */
export async function markGroupRead(callId: string): Promise<MessageResult> {
  if (!UUID.test(String(callId))) return { ok: false, error: "failed" };
  const { supabase } = await client();
  const { error } = await supabase.rpc("mark_gig_chat_read", { p_availability: callId });
  return error ? refused("mark the group read", error) : { ok: true };
}
