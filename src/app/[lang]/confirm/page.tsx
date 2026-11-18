import { Suspense } from "react";
import type { Metadata } from "next";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hashToken } from "@/lib/tokens";
import { MessagePage } from "@/components/site/message-page";

export const metadata: Metadata = { robots: { index: false } };

export default function ConfirmPage({ searchParams }: PageProps<"/[lang]/confirm">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-brand-paper" />}>
      <ConfirmResult searchParams={searchParams} />
    </Suspense>
  );
}

async function ConfirmResult({ searchParams }: { searchParams: PageProps<"/[lang]/confirm">["searchParams"] }) {
  const dict = await getDictionary();
  const lang = await getLocale();
  const token = (await searchParams).token;
  const ok = typeof token === "string" && token.length > 10 && (await confirm(token));
  const c = dict.confirm;
  return (
    <MessagePage
      title={ok ? c.title : c.invalidTitle}
      body={ok ? c.body : c.invalidBody}
      backHref={href("home", lang)}
      backLabel={c.back}
    />
  );
}

async function confirm(token: string) {
  const db = supabaseAdmin();
  if (!db) return false;
  const tokenHash = hashToken(token);
  const { data, error } = await db
    .from("waitlist_signups")
    .select("id, confirmed_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (error || !data) return false;
  if (!data.confirmed_at) {
    const { error: updateError } = await db
      .from("waitlist_signups")
      .update({ confirmed_at: new Date().toISOString() })
      .eq("id", data.id);
    if (updateError) return false;
  }
  return true;
}
