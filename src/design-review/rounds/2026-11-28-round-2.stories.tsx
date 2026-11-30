import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PlusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar } from "@/components/showtime/avatar";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SectionHeading } from "@/components/showtime/section-heading";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (28 Nov 2026): lineup per member (decided 28 Nov). The data model is built
// (20261128120000_lineup_members.sql); these are the screens to edit it, with no Wonder design yet.

const members = [
  { name: "Sam", instruments: ["Vocals", "Guitar"], needs: ["Guitar amp", "Vocal mic"] },
  { name: "Jo", instruments: ["Bass"], needs: ["Bass amp"] },
  { name: "Lou", instruments: ["Drums"], needs: ["Drum kit", "Drum mics"] },
];
const actNeeds = ["PA system", "Monitors"];

function MemberCards() {
  return (
    <div className="flex w-full min-w-0 max-w-72 flex-col gap-sm">
      {members.map((m) => (
        <div key={m.name} className="flex flex-col gap-2 rounded-card border bg-card p-3">
          <div className="flex items-center gap-sm">
            <Avatar kind="act" size="sm" name={m.name} />
            <span className="flex-1 text-body font-title">{m.name}</span>
            <span className="text-caption text-muted-foreground">{m.instruments.join(", ")}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {m.needs.map((n) => (
              <Badge key={n} variant="secondary">
                {n}
              </Badge>
            ))}
            <Badge variant="outline" className="text-muted-foreground">
              <PlusIcon aria-hidden className="size-3" /> Need
            </Badge>
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-2 rounded-card border border-dashed p-3">
        <span className="text-label font-title">The whole band</span>
        <div className="flex flex-wrap gap-1.5">
          {actNeeds.map((n) => (
            <Badge key={n} variant="secondary">
              {n}
            </Badge>
          ))}
        </div>
      </div>
      <Button variant="outline" className="w-fit">
        <PlusIcon aria-hidden /> Add a member
      </Button>
    </div>
  );
}

function MemberRows() {
  return (
    <div className="flex w-full min-w-0 max-w-72 flex-col gap-md">
      <div className="flex flex-col gap-sm">
        <SectionHeading as="h3" aside="3 people">
          Members
        </SectionHeading>
        <ListCard aria-label="Members">
          {members.map((m) => (
            <ListCardItem key={m.name} href="#">
              <Avatar kind="act" size="sm" name={m.name} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-title">{m.name}</span>
                <span className="truncate text-caption text-muted-foreground">
                  {m.instruments.join(", ")} · needs {m.needs.join(", ").toLowerCase()}
                </span>
              </span>
            </ListCardItem>
          ))}
        </ListCard>
      </div>
      <div className="flex flex-col gap-sm">
        <SectionHeading as="h3">The whole band needs</SectionHeading>
        <ChoiceChips type="multiple" aria-label="Whole band needs" value={["pa", "monitors"]} onValueChange={() => {}} options={[{ value: "pa", label: "PA system" }, { value: "monitors", label: "Monitors" }, { value: "di", label: "DI boxes" }]} />
      </div>
      <span className="text-caption text-muted-foreground">Tap a member to edit their instruments and needs on their own screen.</span>
    </div>
  );
}

function ComingChecklist() {
  return (
    <div className="flex w-full min-w-0 max-w-72 flex-col gap-sm">
      <span className="text-label font-title">Who&apos;s playing this night?</span>
      <ul className="flex flex-col divide-y rounded-card bg-card">
        {members.map((m, i) => (
          <li key={m.name} className="flex items-center gap-sm px-3 py-2.5">
            <Checkbox id={`coming-${m.name}`} defaultChecked={i !== 1} />
            <label htmlFor={`coming-${m.name}`} className="flex flex-1 flex-col">
              <span className="text-body">{m.name}</span>
              <span className="text-caption text-muted-foreground">{m.instruments.join(", ")}</span>
            </label>
          </li>
        ))}
      </ul>
      <Notice tone="neutral" icon={false}>
        Needs for this night: PA system, monitors, guitar amp, vocal mic, drum kit, drum mics.
      </Notice>
    </div>
  );
}

function ComingChips() {
  return (
    <div className="flex w-full min-w-0 max-w-72 flex-col gap-sm">
      <span className="text-label font-title">Who&apos;s playing this night?</span>
      <ChoiceChips type="multiple" aria-label="Who's playing" value={["Sam", "Lou"]} onValueChange={() => {}} options={members.map((m) => ({ value: m.name, label: `${m.name} · ${m.instruments[0]}` }))} />
      <span className="text-caption text-muted-foreground">2 of 3 · the venue sees the needs for these two only.</span>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "member-editor",
    title: "Editing members and their needs",
    problem: "Each member now has their instruments and their own needs, plus needs for the whole band (a PA). This replaces the instrument rows with −/+ in onboarding and the profile editor.",
    proposal:
      "Option A: one card per member, needs as chips right on the card, the whole band's needs in a dashed card. Everything on one screen. Option B: a list of members (tap to edit one on its own screen) and the whole band's needs as chips under it: shorter, better on a phone. Accept picks B; for A, write it in the note.",
    refs: ["supabase/migrations/20261128120000_lineup_members.sql", "docs/data-model.md → ArtistMember", "src/components/artist-onboarding/lineup-editor.tsx"],
    options: [
      { label: "A: cards with needs", content: <MemberCards /> },
      { label: "B: list, then one member per screen", content: <MemberRows />, highlight: true },
    ],
  },
  {
    id: "who-is-coming",
    title: "Who's playing, when applying",
    problem: "When applying (and confirming), the act says who plays that night; the Call's needs follow. Today the Apply sheet asks “full band / solo / partial”.",
    proposal:
      "Option A: a checklist of members, with the night's needs worked out under it, so the act sees what the venue will see. Option B: chips, one per member, and a short line. Accept picks A; for B, write it in the note.",
    refs: ["src/components/artist-app/apply-sheet.tsx", "application_members, application_needs()"],
    options: [
      { label: "A: checklist + the night's needs", content: <ComingChecklist />, highlight: true },
      { label: "B: chips", content: <ComingChips /> },
    ],
  },
];

const meta = {
  title: "Review/2026-11-28 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-11-28-round-2",
    title: "Round 2: lineup per member",
    date: "28 Nov 2026",
    intro: "How an act edits its members and their needs, and how it says who plays a given night. The database side is built and tested.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
