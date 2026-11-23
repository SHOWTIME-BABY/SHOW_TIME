"use server";

import { headers } from "next/headers";
import { hasLocale, href, type Locale } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, newToken } from "@/lib/tokens";
import { sendConfirmationEmail } from "@/lib/confirmation-email";

export type WaitlistState = { status: "idle" | "success" | "already" | "error-email" | "error-server" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ACT_TYPES = ["band", "solo"] as const;
const VENUE_ROLES = ["booker", "owner", "technical", "other"] as const;
const VENUE_KINDS = ["bar", "small", "medium"] as const;

export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  // Honeypot: real people never see or fill this field.
  if (String(form.get("website") ?? "") !== "") return { status: "success" };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const role = String(form.get("role") ?? "");
  const detail = String(form.get("detail") ?? "").trim().slice(0, 120) || null;
  const langValue = String(form.get("lang") ?? "fr");
  const source = String(form.get("source") ?? "").trim().slice(0, 60) || null;
  const lang: Locale = hasLocale(langValue) ? langValue : "fr";

  if (!EMAIL.test(email) || email.length > 320) return { status: "error-email" };
  if (role !== "artist" && role !== "venue") return { status: "error-server" };

  // Optional lead details (all can be empty). Only known values are kept.
  const pick = (name: string, allowed: readonly string[]) => {
    const v = String(form.get(name) ?? "");
    return allowed.includes(v) ? v : null;
  };
  const country = String(form.get("country") ?? "").toUpperCase();
  const lead = {
    act_type: role === "artist" ? pick("act_type", ACT_TYPES) : null,
    venue_role: role === "venue" ? pick("venue_role", VENUE_ROLES) : null,
    venue_kind: role === "venue" ? pick("venue_kind", VENUE_KINDS) : null,
    city: String(form.get("city") ?? "").trim().slice(0, 80) || null,
    country: /^[A-Z]{2}$/.test(country) ? country : null,
  };
  // The venue's name; artists no longer send anything here.
  const venueName = role === "venue" ? detail : null;

  const db = supabaseAdmin();
  if (!db) {
    console.error("[waitlist] Supabase env vars missing");
    return { status: "error-server" };
  }

  const token = newToken();
  const tokenHash = hashToken(token);

  const { data: existing, error: readError } = await db
    .from("waitlist_signups")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (readError) {
    console.error("[waitlist] read failed", readError.code, readError.message, readError.hint);
    return { status: "error-server" };
  }

  // If the lead-details migration isn't applied yet, save the signup without them
  // rather than losing it.
  const save = async (withLead: boolean) => {
    const base = { role, detail: venueName, locale: lang, token_hash: tokenHash, ...(withLead ? lead : {}) };
    return existing
      ? db.from("waitlist_signups").update(base).eq("id", existing.id)
      : db.from("waitlist_signups").insert({ email, source, ...base });
  };
  let { error } = await save(true);
  if (error && (error.code === "PGRST204" || error.code === "42703")) {
    console.error("[waitlist] lead columns missing, saving without them");
    ({ error } = await save(false));
  }
  if (error) {
    console.error(`[waitlist] ${existing ? "update" : "insert"} failed`, error.code, error.message);
    return { status: "error-server" };
  }

  const origin = await siteOrigin();
  const sent = await sendConfirmationEmail({
    to: email,
    dict: await getDictionaryFor(lang),
    confirmUrl: `${origin}${href("confirm", lang)}?token=${token}`,
    unsubscribeUrl: `${origin}${href("unsubscribe", lang)}?token=${token}`,
    idempotencyKey: `waitlist-confirm/${tokenHash}`,
  });
  if (!sent) return { status: "error-server" };

  return { status: existing ? "already" : "success" };
}

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
