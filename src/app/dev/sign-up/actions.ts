"use server";

import { headers } from "next/headers";
import type { Locale } from "@/i18n/config";
import type { OnboardingResult } from "@/components/artist-onboarding/artist-onboarding";
import { supabaseServer } from "@/lib/supabase/server";

// Sign-up and artist onboarding against Supabase, as the signed-in person: the access rules (RLS)
// decide what each call may do, not this file. Dev only until the dev has reviewed sign-in.
// Errors are logged here and thrown without detail; the screens show a plain "try again".

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  return supabase;
}

const back = (origin: string, lang: Locale) => `${origin}/auth/confirm?next=/dev/sign-up/${lang === "en" ? "en" : "fr"}`;

async function origin() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function fail(step: string, error: { message: string } | null): never {
  console.error(`[sign-up] ${step}:`, error?.message);
  throw new Error(`Couldn't ${step}`);
}

/** Emails a sign-in link (creates the account the first time). */
export async function sendEmailLink(email: string, lang: Locale) {
  const supabase = await client();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: back(await origin(), lang), data: { locale: lang } },
  });
  if (error) fail("send the link", error);
}

/** The Google page to send the person to. */
export async function googleSignInUrl(lang: Locale) {
  const supabase = await client();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: back(await origin(), lang), skipBrowserRedirect: true },
  });
  if (error || !data.url) fail("start Google sign-in", error);
  return data.url;
}

/** Sets profiles.role, once (choose_role ignores later calls). */
export async function chooseRole(role: "artist" | "venue") {
  const supabase = await client();
  const { error } = await supabase.rpc("choose_role", { p_role: role });
  if (error) fail("choose the role", error);
}

export async function signOut() {
  const supabase = await client();
  await supabase.auth.signOut();
}

type ArtistAnswers = Omit<OnboardingResult, "rider">;

/**
 * Saves what the artist onboarding collected: artist_profiles, then its genres, members and needs.
 * Safe to run again: it updates the profile and replaces the lists, so a retry after a failure
 * doesn't leave half a profile behind. Returns the artist id (the rider is uploaded from the
 * browser into riders/<artist id>/, since a 20 MB file is too big for a Server Action).
 */
export async function saveArtistOnboarding(answers: ArtistAnswers): Promise<string> {
  const supabase = await client();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) fail("save: not signed in", null);

  const video = (p: string) => p === "youtube" || p === "vimeo";
  // The older {instrument, count} lineup is still read by some screens (lineup_members migration).
  const counts = new Map<string, number>();
  for (const m of answers.members) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const fields = {
    name: answers.name,
    home_city: answers.city || null,
    home_lat: answers.cityPosition?.lat ?? null,
    home_lng: answers.cityPosition?.lng ?? null,
    music_embeds: answers.music.filter((m) => !video(m.provider)),
    video_links: answers.music.filter((m) => video(m.provider)),
    lineup: [...counts].map(([instrument, count]) => ({ instrument, count })),
  };

  const { data: existing, error: readError } = await supabase.from("artist_profiles").select("id").eq("user_id", user.id).maybeSingle();
  if (readError) fail("read the profile", readError);
  const { data: saved, error: saveError } = existing
    ? await supabase.from("artist_profiles").update(fields).eq("id", existing.id).select("id").single()
    : await supabase.from("artist_profiles").insert({ user_id: user.id, ...fields }).select("id").single();
  if (saveError || !saved) fail("save the profile", saveError);
  const artistId: string = saved.id;

  // Replace the lists (members first: removing one also removes its needs).
  for (const table of ["artist_members", "artist_backline_requirements", "artist_genres"] as const) {
    const { error } = await supabase.from(table).delete().eq("artist_id", artistId);
    if (error) fail(`clear ${table}`, error);
  }

  if (answers.genres.length) {
    const { data: tags, error } = await supabase.from("genre_tags").select("id, slug").in("slug", answers.genres);
    if (error) fail("read genres", error);
    const { error: insertError } = await supabase.from("artist_genres").insert(tags.map((t) => ({ artist_id: artistId, genre_tag_id: t.id })));
    if (insertError) fail("save genres", insertError);
  }

  const { data: members, error: membersError } = await supabase
    .from("artist_members")
    .insert(answers.members.map((m, position) => ({ artist_id: artistId, name: m.name, instruments: m.instruments, position })))
    .select("id, position");
  if (membersError || !members) fail("save members", membersError);
  const memberId = (position: number) => members.find((m) => m.position === position)?.id ?? null;

  const slugs = [...new Set([...answers.bandNeeds, ...answers.members.flatMap((m) => m.needs)])];
  if (slugs.length) {
    const { data: tags, error } = await supabase.from("equipment_tags").select("id, slug").in("slug", slugs);
    if (error) fail("read equipment", error);
    const tagId = new Map(tags.map((t) => [t.slug as string, t.id as number]));
    const rows = [
      ...answers.bandNeeds.map((slug) => ({ slug, member_id: null as string | null })),
      ...answers.members.flatMap((m, position) => m.needs.map((slug) => ({ slug, member_id: memberId(position) }))),
    ]
      .filter((r) => tagId.has(r.slug))
      .map((r) => ({ artist_id: artistId, equipment_tag_id: tagId.get(r.slug)!, member_id: r.member_id }));
    if (rows.length) {
      const { error: insertError } = await supabase.from("artist_backline_requirements").insert(rows);
      if (insertError) fail("save needs", insertError);
    }
  }

  return artistId;
}
