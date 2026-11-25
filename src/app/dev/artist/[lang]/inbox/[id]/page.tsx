import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { InboxScreen } from "../inbox-screen";

// One conversation: full screen on phones, beside the list on desktop.
// Open http://localhost:3000/dev/artist/en/inbox/a-truskel
export const instant = false;

export default async function ArtistThreadPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  return <InboxScreen lang={lang} selectedId={id} />;
}
