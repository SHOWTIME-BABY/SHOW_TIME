import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { MapPinIcon, PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (3 Dec 2026): what Mía noticed signing up for real on the test project (the artist
// onboarding, src/components/artist-onboarding/). The broken accents she also saw were a copy
// error in the test database, already fixed.

const t = artistOnboardingCopy("en");
const instruments = ["Guitar", "Bass", "Drums", "Vocals", "Keys"].map((v) => ({ value: v, label: v }));
const gear = [
  { value: "main-pa-speakers", label: "Main PA speakers (tops)" },
  { value: "vocal-mic-dynamic", label: "Vocal mic - dynamic" },
  { value: "guitar-combo-amp", label: "Guitar combo amp" },
  { value: "bass-combo-amp", label: "Bass combo amp" },
  { value: "wedge-monitors", label: "Wedge monitors" },
  { value: "full-drum-kit", label: "Full drum kit" },
];

// ——— 1. The "other instrument" field ———

function Instruments({ open: startOpen }: { open?: boolean }) {
  const [value, setValue] = useState(["Guitar"]);
  const [open, setOpen] = useState(!!startOpen);
  return (
    <div className="flex max-w-96 flex-col gap-sm">
      <Field label={t.members.instruments} group>
        <ChoiceChips type="multiple" aria-label={t.members.instruments} value={value} onValueChange={setValue} options={instruments} />
      </Field>
      {startOpen === undefined || open ? (
        <div className="flex gap-sm">
          <Input aria-label={t.members.otherInstrument} placeholder={startOpen === undefined ? t.act.addPlaceholder : "Type the instrument"} autoFocus={startOpen === false} />
          <Button variant="outline">
            <PlusIcon aria-hidden />
            {t.members.addInstrument}
          </Button>
        </div>
      ) : (
        <Button variant="ghost" className="w-fit px-0 text-muted-foreground" onClick={() => setOpen(true)}>
          <PlusIcon aria-hidden />
          Another instrument
        </Button>
      )}
    </div>
  );
}

// ——— 2. The last step forgets the members' needs ———

function StageStep({ variant }: { variant: "before" | "summary" | "ticked" }) {
  const [needs, setNeeds] = useState<string[]>([]);
  const ticked = variant === "ticked" ? ["guitar-combo-amp", ...needs] : needs;
  return (
    <div className="flex max-w-96 flex-col gap-md">
      <h2 className="text-title-md font-title">{t.stage.title}</h2>
      {variant === "summary" ? (
        <ListCard>
          <ListCardItem>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-label font-title">Sam · Guitar</span>
              <span className="text-caption text-muted-foreground">needs Guitar combo amp</span>
            </span>
            <PencilIcon aria-label="Edit Sam" className="size-4 text-muted-foreground" />
          </ListCardItem>
          <ListCardItem>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-label font-title">Léa · Vocals</span>
              <span className="text-caption text-muted-foreground">brings everything</span>
            </span>
            <PencilIcon aria-label="Edit Léa" className="size-4 text-muted-foreground" />
          </ListCardItem>
        </ListCard>
      ) : null}
      <span className="text-label font-title">{variant === "summary" ? "Anything else the whole band needs?" : t.members.band}</span>
      <ChoiceChips
        type="multiple"
        aria-label={t.members.band}
        value={ticked}
        onValueChange={(v) => setNeeds(v.filter((x) => !(variant === "ticked" && x === "guitar-combo-amp")))}
        options={gear.map((g) => (variant === "ticked" && g.value === "guitar-combo-amp" ? { ...g, label: `${g.label} · Sam` } : g))}
      />
    </div>
  );
}

// ——— 3. City ———

function City({ suggest }: { suggest?: boolean }) {
  const [city, setCity] = useState(suggest ? "Mont" : "Paris");
  return (
    <div className="flex max-w-96 flex-col gap-sm">
      <Field label={t.city.label} htmlFor={`city-${suggest ? "b" : "a"}`}>
        <Input id={`city-${suggest ? "b" : "a"}`} value={city} onChange={(e) => setCity(e.target.value)} />
      </Field>
      {suggest ? (
        <ListCard>
          {[
            ["Montreuil", "Seine-Saint-Denis (93)"],
            ["Montpellier", "Hérault (34)"],
            ["Montauban", "Tarn-et-Garonne (82)"],
          ].map(([name, area]) => (
            <ListCardItem key={name}>
              <MapPinIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-label font-title">{name}</span>
                <span className="text-caption text-muted-foreground">{area}</span>
              </span>
            </ListCardItem>
          ))}
        </ListCard>
      ) : null}
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "other-instrument",
    title: "The “other instrument” field is always open",
    problem: "Under the instrument chips there's an empty field already showing “Trumpet”. It reads like Trumpet is filled in, or that you must type something.",
    proposal:
      "Option A (recommended): a “+ Another instrument” link that opens the field when tapped, with “Type the instrument” as the hint. That's what the 24 Nov decision described. Option B: keep the field open, with the neutral hint instead of “Trumpet”.",
    refs: ["docs/context.md 2026-11-24 (artists type their instruments)", "src/components/artist-onboarding/member-editor.tsx"],
    options: [
      { label: "Now", content: <Instruments /> },
      { label: "A: opens on tap", content: <Instruments open={false} />, highlight: true },
      { label: "B: always open, neutral hint", content: <Instruments open /> },
    ],
  },
  {
    id: "stage-needs",
    title: "The last step doesn't show what the members already need",
    problem: "Needs ticked for a member (Sam needs a guitar amp) don't appear on “What do you need on stage?”, so it looks like they were lost, and people may tick them twice.",
    proposal:
      "Option A (recommended): a short list of the members and their needs, each with an edit pencil, then “Anything else the whole band needs?” for shared gear. Option B: the members' needs show already ticked in the same chips, with the member's name.",
    refs: ["src/components/artist-onboarding/artist-onboarding.tsx (stage step)", "docs/context.md 2026-11-28 (needs per member)"],
    options: [
      { label: "Now", content: <StageStep variant="before" /> },
      { label: "A: members' list, then shared gear", content: <StageStep variant="summary" />, highlight: true },
      { label: "B: ticked in the same chips", content: <StageStep variant="ticked" /> },
    ],
  },
  {
    id: "city-suggestions",
    title: "City has no suggestions",
    problem: "City is free text, so “paris”, “Paris 11e” and “Pariss” are three cities, and we can't show “Calls near you” without knowing where the city is.",
    proposal:
      "Option A (recommended): suggestions from the government's free list of French towns (geo.api.gouv.fr, no account needed) as you type, saving the name and its position. Option B: keep free text for now and tidy it later.",
    refs: ["docs/context.md 2026-11-25 (all of France, location-aware)", "artist_profiles.home_city / home_lat / home_lng"],
    options: [
      { label: "Now", content: <City /> },
      { label: "A: French towns as you type", content: <City suggest />, highlight: true },
      { label: "B: keep free text", content: <City /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-03 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-03-round-1",
    title: "Round 1: first real sign-up",
    date: "3 Dec 2026",
    intro: "What Mía noticed signing up as an artist on the test project. The broken accents (“Bo√Æte de DI”) were a copy error in the test database, already fixed.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
