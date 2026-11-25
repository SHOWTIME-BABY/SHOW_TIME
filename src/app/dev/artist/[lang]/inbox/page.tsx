import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { InboxScreen } from "./inbox-screen";

// The artist's Inbox with sample conversations (no sign-in yet).
// Open http://localhost:3000/dev/artist/en/inbox (or /fr). Desktop shows the newest conversation beside the list.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ArtistInboxPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <InboxScreen lang={lang} />;
}
