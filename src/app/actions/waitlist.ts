"use server";

import { headers } from "next/headers";
import { hasLocale, href, type Locale } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hashToken, newToken } from "@/lib/tokens";
import { sendConfirmationEmail } from "@/lib/confirmation-email";

export type WaitlistState = { status: "idle" | "success" | "already" | "error-email" | "error-server" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  if (existing) {
    // Same address again: refresh its link (and side, if it changed) and resend.
    const { error } = await db
      .from("waitlist_signups")
      .update({ role, detail, locale: lang, token_hash: tokenHash })
      .eq("id", existing.id);
    if (error) {
      console.error("[waitlist] update failed", error.code, error.message);
      return { status: "error-server" };
    }
  } else {
    const { error } = await db
      .from("waitlist_signups")
      .insert({ email, role, detail, locale: lang, source, token_hash: tokenHash });
    if (error) {
      console.error("[waitlist] insert failed", error.code, error.message);
      return { status: "error-server" };
    }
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
