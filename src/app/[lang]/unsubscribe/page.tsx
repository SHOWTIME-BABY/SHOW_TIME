import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasLocale, href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hashToken } from "@/lib/tokens";
import { MessagePage } from "@/components/site/message-page";

export const metadata: Metadata = { robots: { index: false } };

// Opening the link only asks; the button deletes. Mail scanners open every link
// in an email, and they must not remove anyone. Deletion is complete (not a
// "do not email" flag), as the privacy notice promises.
export default function UnsubscribePage({ searchParams }: PageProps<"/[lang]/unsubscribe">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-brand-paper" />}>
      <Unsubscribe searchParams={searchParams} />
    </Suspense>
  );
}

async function removeEmail(form: FormData) {
  "use server";
  const token = String(form.get("token") ?? "");
  const langValue = String(form.get("lang") ?? "fr");
  const lang = hasLocale(langValue) ? langValue : "fr";
  const db = supabaseAdmin();
  let ok = false;
  if (db && token.length > 10) {
    const { data, error } = await db.from("waitlist_signups").delete().eq("token_hash", hashToken(token)).select("id");
    ok = !error && (data?.length ?? 0) > 0;
  }
  redirect(`${href("unsubscribe", lang)}?result=${ok ? "done" : "invalid"}`);
}

async function Unsubscribe({ searchParams }: { searchParams: PageProps<"/[lang]/unsubscribe">["searchParams"] }) {
  const dict = await getDictionary();
  const lang = await getLocale();
  const { token, result } = await searchParams;
  const u = dict.unsubscribe;
  const back = { backHref: href("home", lang), backLabel: u.back };

  if (result === "done") return <MessagePage title={u.title} body={u.body} {...back} />;
  if (result === "invalid" || typeof token !== "string") return <MessagePage title={u.invalidTitle} body={u.invalidBody} {...back} />;

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-6 bg-brand-paper px-4 py-16 text-brand-ink md:px-6">
      <h1 className="max-w-[720px] text-[44px] leading-[0.95] font-bold tracking-[-0.03em] md:text-[72px]">{u.askTitle}</h1>
      <p className="max-w-[720px] text-[19px] leading-[1.5] md:text-[22px]">{u.askBody}</p>
      <form action={removeEmail}>
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" className="h-14 bg-brand-ink px-7 text-[18px] font-bold text-brand-paper">{u.button}</button>
      </form>
    </main>
  );
}
