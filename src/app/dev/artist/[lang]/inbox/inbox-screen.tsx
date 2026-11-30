import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import type { Locale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { ArtistInbox } from "@/components/artist-app/artist-inbox";
import { sampleApplications, sampleArtist, sampleThreads } from "@/app/dev/fixtures/artist-calls";
import { sampleArtistGroupChats } from "@/app/dev/fixtures/group-chat";

// Shared by /dev/artist/[lang]/inbox and /inbox/[id]: the list, or one conversation open.
export async function InboxScreen({ lang, selectedId }: { lang: Locale; selectedId?: string }) {
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const copy = artistAppCopy(lang);
  const base = `/dev/artist/${lang}`;
  const threads = sampleThreads(lang, today);
  const groups = sampleArtistGroupChats(lang, today);
  // An application without messages yet (Message from Applications) opens an empty conversation.
  if (selectedId && !threads.some((x) => x.application.id === selectedId) && !groups.some((x) => x.id === selectedId)) {
    const application = sampleApplications(lang, today).find((a) => a.id === selectedId);
    if (!application) notFound();
    threads.push({ application, messages: [] });
  }

  return (
    <ArtistAppShell
      copy={copy.shell}
      active="inbox"
      actName={sampleArtist(lang).actName}
      hrefs={{ calls: base, applications: `${base}/applications`, inbox: `${base}/inbox`, profile: `${base}/profile`, notifications: `${base}/notifications` }}
      unread={{ notifications: true }}
      hideTabsOnPhone={Boolean(selectedId)}
    >
      <ArtistInbox copy={copy} lang={lang} threads={threads} today={today} selectedId={selectedId} hrefs={{ inboxBase: `${base}/inbox`, callBase: `${base}/call`, gigBase: `${base}/gig` }} groups={groups} groupCopy={groupChatCopy(lang)} />
    </ArtistAppShell>
  );
}
