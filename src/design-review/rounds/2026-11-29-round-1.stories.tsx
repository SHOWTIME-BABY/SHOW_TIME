import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ClipboardListIcon, MessageCircleIcon, NewspaperIcon, UserIcon, UsersIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/showtime/avatar";
import { GroupHeading } from "@/components/showtime/group-heading";
import { NotificationRow } from "@/components/showtime/notification-row";
import { ThreadRow, type ThreadRowData } from "@/components/showtime/thread-row";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (29 Nov 2026): the Inbox's information architecture now that each night can have a group
// chat (audit in chat, 29 Nov: ontology and taxonomy). The lists are the real ThreadRow /
// GroupHeading / NotificationRow, filled with the dev fixtures' names. Nothing is changed in the
// screens until these are decided.

type Row = ThreadRowData & { group?: boolean; kind?: "venue" | "act"; people?: { name: string; src?: string; kind: "venue" | "act" }[] };

function List({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div aria-label={label} role="group" className="flex w-full max-w-80 min-w-0 flex-col gap-md">
      {children}
    </div>
  );
}

function Group({ heading, count, highlight, rows, children }: { heading: string; count?: number; highlight?: boolean; rows?: Row[]; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <GroupHeading as="h3" count={count} highlight={highlight} className="px-3">
        {heading}
      </GroupHeading>
      {rows ? <Rows rows={rows} /> : null}
      {children}
    </div>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="flex flex-col">
      {rows.map((r) => (
        <li key={r.name + r.line}>
          <ThreadRow href="#" unreadLabel="unread" kind={r.kind} people={r.people} icon={r.group && !r.people ? <UsersIcon /> : undefined} thread={r} />
        </li>
      ))}
    </ul>
  );
}

// ——— 1. Artist Inbox ———

const yourTurn: Row[] = [
  { name: "Le Truskel", coverSrc: "/photos/at-the-mic.jpg", line: "Fri 11 Dec · Shortlisted", preview: "Could you do a 45-minute set?", time: "14:02", unread: true },
  { name: "La Dame de Canton", coverSrc: "/photos/bass-in-the-haze.jpg", line: "Wed 2 Dec · Applied", preview: "Quick question before we decide…", time: "09:30", unread: true },
];
const theirTurn: Row[] = [{ name: "La Fabrique Sonore", coverSrc: "/photos/at-the-mic.jpg", line: "Fri 4 Dec · Shortlisted · You confirmed", preview: "You: 40 minutes works for us", time: "Yesterday" }];
const grandAmpli: Row = { name: "Le Grand Ampli", coverSrc: "/photos/bass-in-the-haze.jpg", line: "Sun 13 Dec · Confirmed", preview: "You: Perfect, we'll bring our own drum kit.", time: "Fri" };
const peniche: Row = { name: "Péniche Lune", coverSrc: "/photos/bass-in-the-haze.jpg", line: "Thu 12 Nov · Played", preview: "Thanks again for Saturday, the room loved it.", time: "12 Nov" };
const notSelected: Row = { name: "Les Vinyles", line: "Tue 8 Dec · Not selected", preview: "Thanks for applying!", time: "26 Nov" };

function ArtistBefore() {
  return (
    <List label="Inbox today">
      <Group heading="Group chat" rows={[{ group: true, name: "Garage concert", line: "Le Grand Ampli · Sun 13 Dec", preview: "Night Tram: Hi! Can't wait to play with you all.", time: "16:40", unread: true }]} />
      <Group heading="Waiting on you" count={2} highlight rows={yourTurn} />
      <Group heading="Waiting on the venue" count={1} rows={theirTurn} />
      <Group heading="Other conversations" count={3} rows={[grandAmpli, peniche, notSelected]} />
    </List>
  );
}

function ArtistAfter() {
  return (
    <List label="Inbox proposed">
      <Group heading="Applying" count={3}>
        <Rows
          rows={[
            { ...yourTurn[0], line: "Fri 11 Dec · Shortlisted · Confirm availability" },
            { ...yourTurn[1] },
            { ...theirTurn[0] },
          ]}
        />
      </Group>
      <Group heading="Upcoming gigs" count={1}>
        <p className="px-3 pt-1 text-caption font-title text-muted-foreground">Sun 13 Dec · Garage concert</p>
        <Rows rows={[{ ...grandAmpli, line: "Private conversation" }, { group: true, name: "Everyone on the lineup", line: "Le Grand Ampli, Velours, Night Tram", preview: "Night Tram: Hi! Can't wait to play with you all.", time: "16:40", unread: true }]} />
      </Group>
      <Group heading="Past and closed" count={2}>
        <Button variant="link" className="w-fit px-3 text-muted-foreground">
          Show 2 conversations
        </Button>
      </Group>
    </List>
  );
}


// B: one list, newest activity first (Badoo, Bumble, Tinder); what the application needs is a pill
// from its status; past and closed folded away (Posh's Upcoming / Past).
function ArtistOneList() {
  return (
    <List label="Inbox, one list">
      <Rows
        rows={[
          { group: true, people: [{ name: "Le Grand Ampli", src: "/photos/bass-in-the-haze.jpg", kind: "venue" }, { name: "Velours", kind: "act" }], name: "Garage concert", line: "Group chat · Le Grand Ampli, Velours, Night Tram", preview: "Night Tram: Hi! Can't wait to play with you all.", time: "16:40", unread: true },
          { ...yourTurn[0], todo: "Confirm" },
          yourTurn[1],
          theirTurn[0],
          { ...grandAmpli, line: "Sun 13 Dec · Garage concert · On the lineup" },
        ]}
      />
      <Button variant="link" className="w-fit px-3 text-muted-foreground">
        Past and closed (2)
      </Button>
    </List>
  );
}

// ——— 2. Venue: a Call's Messages tab ———

const velours: Row = { kind: "act", name: "Velours", line: "Shortlisted", preview: "Yes, 40 is perfect. Can we use your drum kit?", time: "14:02", unread: true };
const kiko: Row = { kind: "act", name: "Kiko & the Tides", coverSrc: "/photos/at-the-mic.jpg", line: "Applied", preview: "Thanks! 45 minutes works for us", time: "11:40", unread: true };
const lowEnd: Row = { kind: "act", name: "The Low End", coverSrc: "/photos/bass-in-the-haze.jpg", line: "Confirmed", preview: "Soundcheck at 18:00, see you then", time: "Yesterday" };
const marees: Row = { kind: "act", name: "Les Marées", line: "Confirmed", preview: "Perfect, thanks for having us!", time: "Mon" };

function VenueBefore() {
  return (
    <List label="Messages tab today">
      <Group heading="Group chat" rows={[{ group: true, name: "Everyone on the bill", line: "You and 2 acts", preview: "The Low End: And the kick pedal.", time: "09:13", unread: true }]} />
      <Group heading="Your turn" count={2} highlight rows={[velours, kiko]} />
      <Group heading="Their turn" count={1} rows={[lowEnd]} />
      <Group heading="Done" count={1} rows={[marees]} />
    </List>
  );
}

function VenueAfter() {
  return (
    <List label="Messages tab proposed">
      <Group heading="Lineup" count={2} rows={[{ group: true, name: "Everyone on the lineup", line: "You and 2 acts", preview: "The Low End: And the kick pedal.", time: "09:13", unread: true }, { ...lowEnd, line: "Plays 21:30" }, { ...marees, line: "Plays 20:30" }]} />
      <Group heading="Applicants" count={2} rows={[{ ...velours, line: "Shortlisted · Confirm Velours" }, kiko]} />
      <Group heading="Applied, no messages yet" count={1}>
        <p className="px-3 text-body">Mira Sol</p>
      </Group>
    </List>
  );
}


// B: the applicants not written to yet as a strip of photos (Badoo, Tinder's new matches), the
// group chat pinned, then one list newest first with the to-do pill.
function VenueOneList() {
  const fresh = [{ name: "Mira Sol" }, { name: "Rue Oberkampf", src: "/photos/at-the-mic.jpg" }, { name: "Salt Flats" }];
  return (
    <List label="Messages tab, one list">
      <div className="flex flex-col gap-2">
        <GroupHeading as="h3" count={5} className="px-3">
          Applied, no messages yet
        </GroupHeading>
        <ul className="flex gap-sm px-3">
          {fresh.map((a) => (
            <li key={a.name}>
              <a href="#" className="flex w-16 flex-col items-center gap-1 text-center">
                <Avatar kind="act" size="lg" name={a.name} src={a.src} />
                <span className="w-full truncate text-caption">{a.name}</span>
              </a>
            </li>
          ))}
          <li className="flex w-16 flex-col items-center gap-1">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-caption text-muted-foreground">+2</span>
          </li>
        </ul>
      </div>
      <Rows
        rows={[
          { group: true, people: [{ name: "Les Marées", kind: "act" }, { name: "The Low End", src: "/photos/bass-in-the-haze.jpg", kind: "act" }], name: "Everyone on the lineup", line: "Group chat · Les Marées, The Low End", preview: "The Low End: And the kick pedal.", time: "09:13", unread: true },
          { ...velours, todo: "Confirm" },
          kiko,
          { ...lowEnd, line: "On the lineup · plays 21:30" },
          { ...marees, line: "On the lineup · plays 20:30" },
        ]}
      />
    </List>
  );
}

// ——— 4. The place's name ———

function TabBar({ inbox }: { inbox: string }) {
  const tabs = [
    { label: "Calls", Icon: NewspaperIcon },
    { label: "Applications", Icon: ClipboardListIcon },
    { label: inbox, Icon: MessageCircleIcon, active: true },
    { label: "Profile", Icon: UserIcon },
  ];
  return (
    <div className="flex w-full max-w-80 flex-col gap-sm">
      <span className="text-caption text-muted-foreground">Artist tab bar (phone)</span>
      <ul className="grid grid-cols-4 rounded-card border bg-card py-2">
        {tabs.map(({ label, Icon, active }) => (
          <li key={label} className={active ? "flex flex-col items-center gap-1 text-primary" : "flex flex-col items-center gap-1 text-muted-foreground"}>
            <Icon aria-hidden className="size-5" />
            <span className="text-caption">{label}</span>
          </li>
        ))}
      </ul>
      <span className="text-caption text-muted-foreground">
        Venue sidebar: <span className="text-foreground">{inbox}</span> · a Call&apos;s tabs: Overview, Applicants, <span className="text-foreground">Messages</span>
      </span>
    </div>
  );
}

// ——— 6. Group chat notifications ———

function Notifs({ each }: { each: boolean }) {
  const rows = each
    ? [
        { title: "Night Tram: “Hi! Can't wait to play with you all.”", time: "2m" },
        { title: "Velours: “Does anyone have a spare DI box?”", time: "1h" },
        { title: "Le Grand Ampli: “Dinner at 19:00 for all of you.”", time: "2h" },
        { title: "Velours: “Thanks!”", time: "2h" },
      ]
    : [{ title: "4 new messages in the Garage concert group chat", time: "2m" }];
  return (
    <ul className="flex w-full max-w-80 flex-col">
      {rows.map((r) => (
        <li key={r.title}>
          <NotificationRow
            unreadLabel="unread"
            notification={{ ...r, unread: true, detail: "Garage concert · Sun 13 Dec", label: { text: "Group chat", tone: "muted" }, image: { name: "Le Grand Ampli", src: "/photos/bass-in-the-haze.jpg" }, action: { label: "Open the chat", href: "#" } }}
          />
        </li>
      ))}
      <li className="px-3 pt-2 text-caption text-muted-foreground">{each ? "One notification per message, for every act on the lineup." : "At most one a day per chat; the dot and count in Messages say the rest."}</li>
    </ul>
  );
}

const proposals: Proposal[] = [
  {
    id: "artist-inbox-structure",
    title: "Artist Inbox: one list, or grouped by stage",
    problem:
      "Today's list mixes two rules: “Group chat” is a kind, the rest guesses whose turn it is from who wrote last. A group message isn't addressed to anyone, and a venue's “see you Saturday!” puts you in “Waiting on you” with nothing to answer.",
    proposal:
      "B follows the benchmark's messaging apps (Badoo, Bumble, Tinder): one list, newest first, no sections; what the application needs from you is a short pink pill from its status (“Confirm”); a group chat shows its people's photos; the night's name links a gig's two conversations; past and closed fold away (Posh). A groups by stage instead (Applying, Upcoming gigs with both conversations under the night, Past). Accept picks B; for A, write it in the note.",
    refs: ["Benchmark artists.md §5 (Badoo, Bumble, Tinder; Hinge left out), §7 (Posh, Spotify)", "src/components/artist-app/artist-inbox.tsx", "ThreadRow todo (new)"],
    options: [
      { label: "Today", content: <ArtistBefore /> },
      { label: "A: by stage", content: <ArtistAfter /> },
      { label: "B: one list, newest first", content: <ArtistOneList />, highlight: true },
    ],
  },
  {
    id: "venue-messages-structure",
    title: "Venue Messages tab: one list, or Lineup then Applicants",
    problem:
      "The group chat sits on its own, confirmed acts land in “Their turn” or “Done” depending on who wrote last, and “Done” sounds over when the gig hasn't happened. Applicants with no messages take a whole section.",
    proposal:
      "B: applicants not written to yet as a strip of photos on top (the benchmark's new-matches strip: one tap to write first), the group chat pinned, then one list newest first with “Confirm” where the venue must act and “On the lineup · plays 21:30” on confirmed acts. A: a Lineup section (group chat + confirmed acts), then Applicants. Accept picks B; for A, write it in the note.",
    refs: ["Benchmark artists.md §5 (Badoo, Tinder strips)", "src/components/venue-gig/gig-messages.tsx"],
    options: [
      { label: "Today", content: <VenueBefore /> },
      { label: "A: Lineup, then Applicants", content: <VenueAfter /> },
      { label: "B: strip, pinned chat, one list", content: <VenueOneList />, highlight: true },
    ],
  },
  {
    id: "place-name",
    title: "Inbox or Messages",
    problem: "The same place is “Inbox” in English menus, “Messages” in French menus and on a Call's tab, and “Conversations” for screen readers. “Inbox” also suggests notifications, which live behind the bell.",
    proposal: "“Messages” everywhere, in both languages; the screen-reader name follows.",
    refs: ["src/i18n/app/artist-app.ts → shell.nav.inbox", "src/i18n/app/venue-app.ts → shell.nav.inbox"],
    before: <TabBar inbox="Inbox" />,
    after: <TabBar inbox="Messages" />,
  },
  {
    id: "lineup-word",
    title: "“Bill” or “lineup”",
    problem: "The copy says “everyone on the bill”, the venue Overview says “Lineup and running order”, the database says lineup. French already uses “programmation” for both.",
    proposal: "Option B, “lineup”, is already on screen and matches the database. “Bill” is more idiomatic in English gig talk, so it's your call. Accept picks B; for A, write it in the note.",
    refs: ["src/i18n/app/group-chat.ts", "src/i18n/app/artist-app.ts (onBill, …)"],
    options: [
      { label: "A: bill", content: <Rows rows={[{ group: true, name: "Everyone on the bill", line: "You're on the bill · 3 acts", preview: "Night Tram: Hi! Can't wait to play with you all.", time: "16:40" }]} /> },
      { label: "B: lineup", content: <Rows rows={[{ group: true, name: "Everyone on the lineup", line: "You're on the lineup · 3 acts", preview: "Night Tram: Hi! Can't wait to play with you all.", time: "16:40" }]} />, highlight: true },
    ],
  },
  {
    id: "group-notifications",
    title: "Group chat notifications",
    problem: "Today every group chat message notifies everyone else on the lineup. With four acts chatting about gear, the bell fills up with talk, and it's meant for news.",
    proposal: "At most one notification a day per chat (“4 new messages in the Garage concert group chat”); the unread dot and count in Messages carry the rest. Private conversations keep one per venue message.",
    refs: ["supabase/migrations/20261129120000_group_chat.sql → notify_gig_chat_message()", "docs/data-model.md → Notification: news only"],
    before: <Notifs each />,
    after: <Notifs each={false} />,
  },
];

const meta = {
  title: "Review/2026-11-29 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-29-round-1",
    title: "Round 1: the Inbox after the group chat",
    date: "29 Nov 2026",
    intro:
      "From the information architecture audit: what our words mean (ontology) and how conversations are grouped (taxonomy), now that a night can have a group chat. Updated after our chat: no more turns, so “Your turn / Their turn” leaves the vocabulary and “Waiting on you” means only the venue's to-do panel. Proposals 1 and 2 compare today, grouping by stage (A) and the benchmark's single list (B). Each panel is a list built from the real rows; the screens change once you decide.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
