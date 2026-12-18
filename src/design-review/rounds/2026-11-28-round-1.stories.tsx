import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { GroupHeading } from "@/components/showtime/group-heading";
import { NotificationRow } from "@/components/showtime/notification-row";
import { SectionNav } from "@/components/showtime/section-nav";
import { cn } from "@/lib/utils";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (28 Nov 2026): three choices Mía asked to see after the 27 Nov list: the profile editors
// on a phone, the poster item in "Before the night", and the filters in the venue's notifications.

// ——— 1. Profile editors on a phone ———

const sections = [
  { value: "basics", title: "Basics", summary: "The Low End · Paris", done: true },
  { value: "photos", title: "Photos", summary: "1 photo", done: true },
  { value: "lineup", title: "Lineup", summary: "4 people", done: true },
  { value: "links", title: "Links", summary: "Instagram, Bandcamp…", done: false },
];

function Phone({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex flex-col gap-1">
      {label ? <span className="text-caption text-muted-foreground">{label}</span> : null}
      <div className="flex h-[30rem] w-60 flex-col gap-sm overflow-hidden rounded-[1.75rem] border bg-background p-3">{children}</div>
    </div>
  );
}

function FakeField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption">{label}</span>
      <span className="rounded-md border bg-card px-3 py-2 text-label">{value}</span>
    </div>
  );
}

function StackedEditor() {
  return (
    <Phone label="One long page">
      <span className="text-title-sm font-title">Edit profile</span>
      <TabsPrimitive.Root defaultValue="basics" orientation="vertical" className="flex flex-col gap-sm">
        <SectionNav items={sections} aria-label="Sections, stacked" doneLabel="complete" className="gap-0" />
        <TabsPrimitive.Content value="basics" className="flex flex-col gap-2 rounded-card border bg-card p-3">
          <span className="text-label font-title">Basics</span>
          <FakeField label="Act name" value="The Low End" />
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </Phone>
  );
}

function DrillList() {
  return (
    <Phone label="Screen 1: the sections">
      <span className="text-title-sm font-title">Edit profile</span>
      <ul className="flex flex-col divide-y rounded-card bg-card">
        {sections.map((s) => (
          <li key={s.value} className="flex items-center gap-2 px-3 py-2.5">
            <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", s.done ? "bg-primary text-primary-foreground" : "border border-dashed border-muted-foreground")}>
              {s.done ? <CheckIcon className="size-3" /> : null}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label font-title">{s.title}</span>
              <span className="truncate text-caption text-muted-foreground">{s.summary}</span>
            </span>
            <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
          </li>
        ))}
      </ul>
      <span className="text-caption text-muted-foreground">Profile 75% complete</span>
    </Phone>
  );
}

function DrillSection() {
  return (
    <Phone label="Screen 2: one section">
      <span className="flex items-center gap-1 text-label text-muted-foreground">
        <ChevronLeftIcon aria-hidden className="size-4" /> Edit profile
      </span>
      <span className="text-title-sm font-title">Basics</span>
      <FakeField label="Act name" value="The Low End" />
      <FakeField label="City" value="Paris" />
      <FakeField label="About the act" value="Loud guitars, quiet vocals." />
    </Phone>
  );
}

// ——— 2. Poster in "Before the night" ———

function Checklist({ poster }: { poster: "optional" | "none" | "soon" }) {
  const items = [
    { label: "Running order set", done: true },
    { label: "Soundcheck times set", done: true },
    { label: "Fill the open slot", aside: "1 left" },
    { label: "Riders from the acts", aside: "1 of 2 in" },
    ...(poster === "none" ? [] : [{ label: "Poster for the night", aside: poster === "optional" ? "Optional" : "Coming soon" }]),
  ];
  return (
    <ul className="flex w-72 flex-col divide-y rounded-card border bg-card">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2 px-3 py-2.5">
          <span aria-hidden className={cn("flex size-4 shrink-0 items-center justify-center rounded-full", i.done ? "bg-primary text-primary-foreground" : "border border-muted-foreground")}>
            {i.done ? <CheckIcon className="size-2.5" /> : null}
          </span>
          <span className={cn("flex-1 text-label", i.done && "text-muted-foreground line-through")}>{i.label}</span>
          {i.aside ? <span className="text-caption text-muted-foreground">{i.aside}</span> : null}
        </li>
      ))}
    </ul>
  );
}

// ——— 3. Filters in the venue's notifications ———

function Panel({ filters }: { filters?: boolean }) {
  const rows = [
    { title: "Kiko & the Tides applied", detail: "Indie concert · Tue 15 Sept", time: "2h", unread: true },
    { title: "Pantin Ferry withdrew", detail: "Halloween special · Sat 10 Oct", time: "6h", unread: true },
    { title: "Lineup complete", detail: "Folk evening · Sat 26 Sept · 2 of 2 acts", time: "1d" },
  ];
  return (
    <div className="flex w-80 flex-col rounded-card border bg-card">
      <div className="flex flex-col gap-sm border-b p-3">
        <span className="text-title-sm font-title">Notifications</span>
        {filters ? (
          <ChoiceChips
            type="single"
            aria-label="Show"
            value="all"
            onValueChange={() => {}}
            options={[
              { value: "all", label: "All" },
              { value: "applications", label: "Applications" },
              { value: "lineups", label: "Lineups" },
              { value: "calls", label: "Calls" },
            ]}
          />
        ) : null}
      </div>
      <div className="flex flex-col py-2">
        <GroupHeading as="h3" className="px-inset-md pb-1">
          Today
        </GroupHeading>
        <ul>
          {rows.map((r) => (
            <li key={r.title}>
              <NotificationRow notification={r} href="#" unreadLabel="unread" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "editors-on-phone",
    title: "Profile editors on a phone",
    problem: "On a phone, the artist and venue profile editors put the section list first and the selected section under it, so you scroll past the list to edit.",
    proposal:
      "Option A (built): one long page. Option B: two screens, the way phone settings work: the list of sections, then a tap opens one section on its own screen with a back link. Desktop stays as it is (list beside the editor). Accept picks B; for A, write it in the note.",
    refs: ["src/components/artist-profile/artist-profile-editor.tsx", "src/components/venue-profile/venue-profile-editor.tsx", "Showtime/SectionNav"],
    options: [
      { label: "A: one long page (built)", content: <StackedEditor /> },
      {
        label: "B: list, then one section per screen",
        content: (
          <div className="flex gap-md">
            <DrillList />
            <DrillSection />
          </div>
        ),
        highlight: true,
      },
    ],
  },
  {
    id: "poster-item",
    title: "“Poster for the night” in Before the night",
    problem: "Wonder's checklist ends with “Poster for the night · Optional”, but Showtime has no poster feature: ticking it does nothing and there's nothing to open.",
    proposal:
      "Option A (built): keep it as a reminder the venue ticks itself. Option B: take it out until there's a poster feature. Option C: keep it, marked “Coming soon”, to test interest. Accept picks B; for A or C, write it in the note.",
    refs: ["src/components/venue-gig/gig-overview.tsx", "Wonder: Venue Desktop Gig Page"],
    options: [
      { label: "A: optional reminder (built)", content: <Checklist poster="optional" /> },
      { label: "B: removed", content: <Checklist poster="none" />, highlight: true },
      { label: "C: coming soon", content: <Checklist poster="soon" /> },
    ],
  },
  {
    id: "notification-filters",
    title: "Filters in the venue's notifications",
    problem: "The Wonder panel has All / Applications / Lineups / Calls. The benchmark (artists.md §6) advised no category filters at launch, because the volume is low.",
    proposal:
      "Option A (built): the filters, as in Wonder, since a venue gets one “applied” per application. Option B: no filters, the list grouped by day only, like the artists' page. Accept keeps A; for B, write it in the note.",
    refs: ["src/components/notifications/venue-notifications.tsx", "Wonder: Notifications Panel", "Mobbin benchmark artists.md §6"],
    options: [
      { label: "A: filters (built)", content: <Panel filters />, highlight: true },
      { label: "B: no filters", content: <Panel /> },
    ],
  },
];

const meta = {
  title: "Review/2026-11-28 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-28-round-1",
    title: "Round 1: phone editors, the poster item, notification filters",
    date: "28 Nov 2026",
    intro: "Three choices you asked to see. The full screens are in the review guide (docs/review-guide.md).",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
