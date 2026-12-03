import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/showtime/avatar";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { ListCard } from "@/components/showtime/list-card";
import { SectionHeading } from "@/components/showtime/section-heading";
import { StepProgress } from "@/components/showtime/step-progress";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { ReviewRound, type Proposal } from "../review-round";

// Round 3 (3 Dec 2026): Mía, after the round 1 changes: "the members thing needs to be enclosed on
// its own, so we understand we're modifying something hierarchically underneath what's on top."
// References from the Nov 2026 benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11).

const t = artistOnboardingCopy("en");
const instruments = ["Guitar", "Bass", "Drums", "Vocals", "Keys"].map((v) => ({ value: v, label: v }));
const gear = ["Guitar combo amp", "1/4\" instrument cables", "Guitar half/full stack", "Guitar stands"].map((v) => ({ value: v, label: v }));

/** A phone-sized frame, so each option is seen as a whole screen. */
function Phone({ children, caption }: { children: React.ReactNode; caption?: string }) {
  return (
    <figure className="flex flex-col gap-sm">
      <div className="relative h-150 w-80 overflow-hidden rounded-card border bg-background">{children}</div>
      {caption ? <figcaption className="max-w-80 text-caption text-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}

function ActTop() {
  return (
    <div className="flex flex-col gap-md">
      <StepProgress current={1} total={5} label="1 of 5" />
      <h2 className="text-title-md font-title">{t.act.title}</h2>
      <Field label={t.act.name} htmlFor="r3-act">
        <Input id="r3-act" defaultValue="Two Guitars Test" />
      </Field>
    </div>
  );
}

function MemberFields({ idPrefix }: { idPrefix: string }) {
  const [plays, setPlays] = useState(["Guitar"]);
  const [needs, setNeeds] = useState(["Guitar combo amp"]);
  return (
    <div className="flex flex-col gap-md">
      <Field label={t.members.name} htmlFor={`${idPrefix}-name`}>
        <Input id={`${idPrefix}-name`} defaultValue="Sam" />
      </Field>
      <Field label={t.members.instruments} group>
        <ChoiceChips type="multiple" aria-label={t.members.instruments} value={plays} onValueChange={setPlays} options={instruments} />
      </Field>
      <Button variant="ghost" className="w-fit px-0 text-muted-foreground">
        <PlusIcon aria-hidden />
        {t.members.anotherInstrument}
      </Button>
      <Field label={t.members.needs} group>
        <ChoiceChips type="multiple" aria-label={t.members.needs} value={needs} onValueChange={setNeeds} options={gear} />
      </Field>
    </div>
  );
}

// The members as the act step lists them (same rows as src/components/artist-onboarding/member-editor.tsx).
function MemberRows({ members }: { members: { name: string; line: string }[] }) {
  return (
    <div className="flex flex-col gap-sm">
      <SectionHeading as="h3" aside={`${members.length} people`}>
        {t.members.title}
      </SectionHeading>
      <ListCard aria-label={t.members.title}>
        {members.map((m) => (
          <li key={m.name}>
            <button type="button" className="flex w-full items-center gap-sm px-inset-md py-3 text-left hover:bg-overlay-hover">
              <Avatar kind="act" size="sm" name={m.name} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body font-title">{m.name}</span>
                <span className="truncate text-caption text-muted-foreground">{m.line}</span>
              </span>
              <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ListCard>
      <Button variant="outline" className="w-fit">
        <PlusIcon aria-hidden />
        {t.members.add}
      </Button>
    </div>
  );
}

// Now: the member's fields replace the list, right under the act's fields, on the same level.
function Now() {
  return (
    <Phone>
      <div className="flex flex-col gap-md overflow-y-auto p-inset-md">
        <ActTop />
        <Button variant="ghost" className="w-fit px-0">
          <ChevronLeftIcon aria-hidden />
          {t.members.back}
        </Button>
        <MemberFields idPrefix="r3-now" />
      </div>
    </Phone>
  );
}

// A: a bottom sheet over the act, like Apply and the venue's gear details; Done brings you back to
// the act with the member in the list.
function SheetOption() {
  return (
    <div className="flex flex-wrap gap-md">
      <Phone caption="1. Tap a member (or “Add a member”): the sheet slides up over the act.">
        <div inert className="flex flex-col gap-md p-inset-md opacity-40">
          <ActTop />
        </div>
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-x-0 bottom-0 flex max-h-[85%] flex-col gap-md overflow-y-auto rounded-t-[20px] border-t bg-card p-inset-md">
          <div className="mx-auto h-1 w-10 rounded-full bg-border" />
          <div className="flex items-start justify-between gap-sm">
            <div className="flex flex-col">
              <span className="text-caption text-muted-foreground">Member of Two Guitars Test · 1 of 2</span>
              <span className="text-title-sm font-title">Sam</span>
            </div>
            <Button variant="ghost" size="icon" aria-label="Close">
              <XIcon aria-hidden />
            </Button>
          </div>
          <MemberFields idPrefix="r3-sheet" />
          <Button size="lg">{t.members.done}</Button>
        </div>
      </Phone>
      <Phone caption="2. After Done: back on the act, the member is a row in the list with what they play and need. Tap it to open the sheet again.">
        <div className="flex h-full flex-col gap-md overflow-y-auto p-inset-md">
          <ActTop />
          <MemberRows
            members={[
              { name: "Sam", line: "Guitar · needs guitar combo amp" },
              { name: "Alex", line: "Guitar, Banjo · needs guitar combo amp" },
            ]}
          />
          <Button size="lg" className="mt-auto">
            {t.next}
          </Button>
        </div>
      </Phone>
    </div>
  );
}

// B: the member opens in its own card, inside the step, the act above it.
function CardOption() {
  return (
    <Phone>
      <div className="flex flex-col gap-md overflow-y-auto p-inset-md">
        <ActTop />
        <span className="text-label font-title">Members · 2 people</span>
        <div className="flex flex-col gap-md rounded-card border border-primary/40 bg-card p-inset-md">
          <div className="flex items-center justify-between">
            <span className="text-caption text-muted-foreground">Member 1 of 2</span>
            <Button variant="ghost" size="sm">
              {t.members.done}
            </Button>
          </div>
          <MemberFields idPrefix="r3-card" />
        </div>
        <div className="flex items-center justify-between rounded-card border p-inset-md">
          <span className="flex flex-col">
            <span className="text-label font-title">Alex</span>
            <span className="text-caption text-muted-foreground">Guitar · needs guitar combo amp</span>
          </span>
          <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
        </div>
      </div>
    </Phone>
  );
}

// C: the member is a screen of its own, with the act's name as a breadcrumb back.
function ScreenOption() {
  return (
    <Phone>
      <div className="flex flex-col gap-md overflow-y-auto p-inset-md">
        <Button variant="ghost" className="w-fit px-0 text-muted-foreground">
          <ChevronLeftIcon aria-hidden />
          Two Guitars Test
        </Button>
        <div className="flex flex-col">
          <span className="text-caption text-muted-foreground">Member 1 of 2</span>
          <h2 className="text-title-md font-title">Sam</h2>
        </div>
        <MemberFields idPrefix="r3-screen" />
        <Button size="lg">{t.members.done}</Button>
      </div>
    </Phone>
  );
}

const proposals: Proposal[] = [
  {
    id: "member-enclosed",
    title: "Editing a member looks like part of the act",
    problem:
      "When you open a member, their fields appear right under the act's name, at the same level, so it isn't clear you're editing one person inside the act (and the act's “Next” stays at the bottom).",
    proposal:
      "Option A (recommended): the member opens in a bottom sheet over the act, titled with their name and “Member of <act> · 1 of 2”, with its own Done; after Done you're back on the act, the member a row in the list. We already open sub-items this way (Apply, the venue's gear details), so it's one pattern to learn. Option B: the member opens in its own outlined card inside the step, the other members as rows below. Option C: the member is a screen of its own, with the act's name as the way back.",
    refs: [
      "A: Fresha step-up dialog (benchmark venues/confirm-lineup_Fresha_5166b3a8): one extra step in a layer on top of the screen you're on",
      "A: Slopes / Airbnb map bottom sheets with a drag handle (artists/map_Slopes_80cbcd89, map_Airbnb_7bb1b955)",
      "A: our GearDetailsSheet (details under one ticked piece of gear) and the Apply sheet: the same pattern already in Showtime",
      "C: Airbnb listing editor (venues/onboarding_Airbnb_f9bb1773): each space opens as its own screen, titled with its name, with a back arrow",
      "C: Fresha breadcrumb “Services > Professional > Time”: you always see where you are",
      "src/components/artist-onboarding/member-editor.tsx",
    ],
    options: [
      { label: "Now", content: <Now /> },
      { label: "A: bottom sheet over the act", content: <SheetOption />, highlight: true },
      { label: "B: its own card in the step", content: <CardOption /> },
      { label: "C: a screen of its own", content: <ScreenOption /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-03 Round 3",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-03-round-3",
    title: "Round 3: members as their own thing",
    date: "3 Dec 2026",
    intro:
      "How a member reads as something inside the act. Round 1 is applied: “Another instrument” opens on tap, members' needs show ticked with a count, and the city suggests French towns.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
