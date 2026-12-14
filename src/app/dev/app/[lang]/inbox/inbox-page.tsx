import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import type { Locale } from "@/i18n/config";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { groupChatCopy } from "@/i18n/app/group-chat";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { readArtist } from "../../artist-data";
import { readMyApplications } from "../../booking-data";
import { readInbox } from "../../messages-data";
import { appHrefs, signedIn } from "../../session";
import { artistShellHrefs } from "../profile/artist-profile-page";
import { InboxLive } from "./inbox-live";

// Shared by /dev/app/[lang]/inbox and /inbox/[id]: the act's Messages on real data in the TEST
// project (sprint 5), the list, or one conversation open (an application id, or "group-<application
// id>" for a night's group chat). Sending, Confirm availability and read markers are saved.
export async function InboxPage({ lang, selectedId }: { lang: Locale; selectedId?: string }) {
  const { supabase, user, role } = await signedIn(lang);
  const hrefs = appHrefs(lang);
  if (role !== "artist") redirect(hrefs.calendar);
  const artist = await readArtist(supabase, { userId: user.id });
  if (!artist) redirect(hrefs.signUp);
  const today = format(new Date(), "yyyy-MM-dd");
  const applications = await readMyApplications(supabase, artist, lang);
  const inbox = await readInbox(supabase, applications, user.id, lang, today);
  if (selectedId && !inbox.threads.some((x) => x.application.id === selectedId) && !inbox.groups.some((g) => g.id === selectedId)) notFound();
  const copy = artistAppCopy(lang);
  const unread = inbox.threads.some((x) => x.messages.some((m) => m.sender === "venue" && !m.read)) || inbox.groups.some((g) => g.unread);

  return (
    <ArtistAppShell copy={copy.shell} active="inbox" actName={artist.name} hrefs={artistShellHrefs(lang)} unread={{ inbox: unread }} hideTabsOnPhone={Boolean(selectedId)}>
      <InboxLive
        // Each conversation opened is read fresh from the server.
        key={selectedId ?? "list"}
        copy={copy}
        lang={lang}
        threads={inbox.threads}
        groups={inbox.groups}
        groupCalls={inbox.groupCalls}
        groupCopy={groupChatCopy(lang)}
        today={today}
        selectedId={selectedId}
        hrefs={{ inboxBase: hrefs.inbox, callBase: `/dev/app/${lang}/calls`, gigBase: `/dev/app/${lang}/gigs` }}
      />
    </ArtistAppShell>
  );
}
