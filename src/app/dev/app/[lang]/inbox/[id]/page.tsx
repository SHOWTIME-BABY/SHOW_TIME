import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { UUID } from "../../../validate";
import { InboxPage } from "../inbox-page";

// One conversation: an application's thread (its id) or a night's group chat (group-<application
// id>). Full screen on phones, beside the list on desktop.
export const instant = false;

export default async function ArtistThreadPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !UUID.test(id.replace(/^group-/, ""))) notFound();
  return <InboxPage lang={lang} selectedId={id} />;
}
