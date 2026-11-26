import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AlertTriangleIcon, BellIcon, EyeIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/showtime/notice";
import { PillTab, PillTabsList } from "@/components/showtime/pill-tabs";
import { SectionHeading } from "@/components/showtime/section-heading";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (26 Nov 2026): the design-system cleanup pass found three patterns that looked different
// from screen to screen, now one component each (Notice, SectionHeading, PillTabs); plus Mía's
// question on the logo next to the name in the app headers.
// Decisions (26 Nov): 1. B, the app icon beside the name. Mía asked whether stacked text should be
// centred; the guidelines keep show / time left-aligned to each other (the pair is centred over the
// square only in the lockup), so it stays left-aligned. 2. Accept: border + tint. 3. Accept. 4. Accept.

// ——— Logo in the app headers ———

function ArtistName() {
  return <span className="text-title-md font-strong tracking-tight text-primary">showtime</span>;
}

function VenueName() {
  return (
    <span className="flex w-fit flex-col text-title-md leading-[0.8] font-strong tracking-tight text-foreground">
      <span>show</span>
      <span>time</span>
    </span>
  );
}

function AppIcon() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/app-icon.png" alt="" className="size-9 shrink-0 rounded-sm" />;
}

function Print() {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-brand-paper p-0.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/spotlights.png" alt="" className="size-full object-contain" />
    </span>
  );
}

function Headers({ mark }: { mark?: React.ReactNode }) {
  return (
    <div className="flex w-90 flex-col gap-md">
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">Artist app, top bar</span>
        <div className="flex h-16 items-center gap-xl border-b bg-background px-inset-md">
          <span className="flex items-center gap-2">
            {mark}
            <ArtistName />
          </span>
          <span className="text-label text-muted-foreground">Calls · Applications</span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption text-muted-foreground">Venue app, sidebar</span>
        <div className="flex w-60 items-center justify-between border-r bg-background p-inset-md">
          <span className="flex items-center gap-2">
            {mark}
            <VenueName />
          </span>
          <BellIcon aria-hidden className="size-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}

// ——— Notices: the looks before, and Notice ———

function NoticesBefore() {
  return (
    <div className="flex w-90 flex-col gap-sm">
      <p className="flex gap-2 rounded-card border border-warning/40 bg-warning/10 p-3 text-label">
        <AlertTriangleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
        Apply sheet: bring your own drum kit.
      </p>
      <p className="flex items-start gap-2 rounded-card bg-status-availability-open/12 px-4 py-3 text-label">
        <AlertTriangleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-status-availability-open" />
        Gig page: bring your own drum kit.
      </p>
      <p className="rounded-card border border-status-application-accepted/40 px-4 py-3 text-label text-status-application-accepted">Applications: you&apos;re on the bill.</p>
      <div className="flex flex-wrap items-center justify-between gap-sm rounded-card border border-primary/40 px-4 py-3">
        <p className="flex items-start gap-2 text-label text-primary">
          <EyeIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          Profile: how venues see you.
        </p>
        <Button size="sm" variant="outline">
          Back
        </Button>
      </div>
      <p className="rounded-card bg-secondary px-4 py-3 text-label text-muted-foreground">Gig page: the venue cancelled this night.</p>
    </div>
  );
}

function NoticesAfter({ borderless }: { borderless?: boolean }) {
  const c = borderless ? "border-transparent" : undefined;
  return (
    <div className="flex w-90 flex-col gap-sm">
      <Notice tone="warning" className={c}>
        Apply sheet and Gig page: bring your own drum kit.
      </Notice>
      <Notice tone="success" className={c}>
        Applications: you&apos;re on the bill.
      </Notice>
      <Notice
        tone="info"
        className={c}
        action={
          <Button size="sm" variant="outline">
            Back
          </Button>
        }
      >
        Profile: how venues see you.
      </Notice>
      <Notice className={c}>Gig page: the venue cancelled this night.</Notice>
    </div>
  );
}

// ——— Section titles ———

function HeadingsBefore() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <span className="text-caption text-muted-foreground">Profile</span>
      <h2 className="text-title-sm font-title text-muted-foreground">
        Lineup · <span className="font-normal">4 people</span>
      </h2>
      <span className="text-caption text-muted-foreground">Gig page</span>
      <h2 className="text-title-sm font-title">Running order</h2>
    </div>
  );
}

function HeadingsAfter() {
  return (
    <div className="flex w-90 flex-col gap-md">
      <span className="text-caption text-muted-foreground">Profile</span>
      <SectionHeading aside="4 people">Lineup</SectionHeading>
      <span className="text-caption text-muted-foreground">Gig page</span>
      <SectionHeading>Running order</SectionHeading>
    </div>
  );
}

// ——— Pill tabs ———

function TabsRow({ small }: { small?: boolean }) {
  return (
    <TabsPrimitive.Root defaultValue="pending" className="w-90">
      <PillTabsList aria-label="Stages">
        {[
          ["pending", "New", 4],
          ["retained", "Shortlisted", 2],
          ["accepted", "Confirmed", "1/3"],
        ].map(([value, label, count]) => (
          <PillTab key={value} value={String(value)} count={count} className={small ? "h-8 px-3" : undefined}>
            {label}
          </PillTab>
        ))}
      </PillTabsList>
      {["pending", "retained", "accepted"].map((value) => (
        <TabsPrimitive.Content key={value} value={value} className="sr-only">
          {value}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}

function TabsBefore() {
  return (
    <div className="flex flex-col gap-sm">
      <span className="text-caption text-muted-foreground">Review applicants (32px)</span>
      <TabsRow small />
      <span className="text-caption text-muted-foreground">Artist Applications (36px)</span>
      <TabsRow />
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "header-logo",
    title: "The logo next to the name in the app headers",
    problem:
      "The app headers show only the name, and each app writes it differently: “showtime” on one line in pink (artist), “show / time” stacked in white (venue).",
    proposal:
      "A: as today. B: the app icon beside the name; the guidelines say to use it below 160px, and the header is about 36px. C: the print (lamps and square) on a pink tile; it follows the brand, but at this size it's far under the 160px minimum, so the grain turns to noise. Accept picks B; for A or C, write the letter in the note. If you also want one name style for both apps, say which there too.",
    refs: ["design-system/brand/GUIDELINES.md §1 Versions, §3 Minimum size", "src/components/artist-app/artist-app-shell.tsx", "src/components/venue-app/venue-app-shell.tsx"],
    options: [
      { label: "A: name only (today)", content: <Headers /> },
      { label: "B: app icon + name", content: <Headers mark={<AppIcon />} />, highlight: true },
      { label: "C: print + name", content: <Headers mark={<Print />} /> },
    ],
  },
  {
    id: "notices",
    title: "Notices",
    problem: "Five different looks for warnings, confirmations and modes: some with a border, some without, the gig page's warning in yellow-orange, the confirmation with coloured text.",
    proposal:
      "One Notice component, four tones (warning, success, info, neutral), each with an icon and white text. A (built): border plus a light tint. B: the tint only, no border. Accept keeps A; for B, write it in the note.",
    refs: ["src/components/showtime/notice.tsx", "Showtime/Notice"],
    options: [
      { label: "Before", content: <NoticesBefore /> },
      { label: "A: border + tint (built)", content: <NoticesAfter />, highlight: true },
      { label: "B: tint only", content: <NoticesAfter borderless /> },
    ],
  },
  {
    id: "section-titles",
    title: "Section titles",
    problem: "The Profile's section titles were grey, the Gig page, Call page and Post a Call ones white.",
    proposal: "One SectionHeading, white everywhere, with the extra fact (“4 people”) in grey. It's the look most screens already had.",
    refs: ["src/components/showtime/section-heading.tsx", "Showtime/SectionHeading"],
    before: <HeadingsBefore />,
    after: <HeadingsAfter />,
    afterLabel: "Proposed (built): white everywhere",
  },
  {
    id: "pill-tabs",
    title: "Pill tabs",
    problem: "The stage tabs in Review applicants were 32px tall, the artist's Applications tabs 36px.",
    proposal: "One PillTabs component at 36px everywhere: easier to tap on phones, and the desktop row has room.",
    refs: ["src/components/showtime/pill-tabs.tsx", "Showtime/PillTabs"],
    before: <TabsBefore />,
    after: <TabsRow />,
    afterLabel: "Proposed (built): 36px everywhere",
  },
];

const meta = {
  title: "Review/2026-11-26 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-26-round-2",
    title: "Round 2: logo in the header, and the cleanup",
    date: "26 Nov 2026",
    intro:
      "The logo question, then three looks the cleanup made consistent. The new components are under Showtime/ (ListCard, GroupHeading, SectionHeading, Notice, PillTabs).",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
