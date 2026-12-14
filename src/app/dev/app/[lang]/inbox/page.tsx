import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { InboxPage } from "./inbox-page";

// The act's Messages on real data in the TEST project (sprint 5): its conversations with venues,
// one per application, and the group chats of the nights it plays, newest first.
// Open http://localhost:3000/dev/app/fr/inbox, signed in as an act.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistInboxPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <InboxPage lang={lang} />;
}
