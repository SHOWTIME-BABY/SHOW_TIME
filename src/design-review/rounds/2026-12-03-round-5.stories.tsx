import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { CityField } from "@/components/showtime/city-field";
import { CountedTextarea, Field } from "@/components/showtime/field";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { StepActions } from "@/components/venue-onboarding/step-actions";
import { venueOnboardingCopy, venueTypes } from "@/i18n/app/venue-onboarding";
import { ReviewRound, type Proposal } from "../review-round";

// Round 5 (3 Dec 2026): round 4's capacity question, which Mía set aside ("later") to see the two
// options on the actual screen. Each option is the venue basics step as built, with only the
// capacity changed, in French (as she uses it), at phone size here and at laptop size via the link.

const copy = venueOnboardingCopy("fr");
const t = copy.basics;
const ranges = [
  { value: "under-50", label: "Moins de 50" },
  { value: "50-100", label: "50 à 100" },
  { value: "100-200", label: "100 à 200" },
  { value: "200-500", label: "200 à 500" },
  { value: "500-plus", label: "Plus de 500" },
];
// The hint, said once and under capacity only (it used to run under the address on a laptop).
const hint = "Facultatif. Les artistes filtrent par jauge : ça aide les bons groupes à vous trouver.";

type Kind = "now" | "chips" | "dropdown";

function Basics({ kind }: { kind: Kind }) {
  const [type, setType] = useState("cafe_concert");
  const [range, setRange] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState({ name: "65 Boulevard Ornano, 75018 Paris", lat: 48.894, lng: 2.348, town: "Paris 18e" });

  const addressField = (
    <Field label={t.address} htmlFor={`r5-address-${kind}`}>
      <CityField id={`r5-address-${kind}`} value={address} onChange={(v) => setAddress({ ...address, ...v })} search={async () => []} listLabel={t.addresses} />
    </Field>
  );

  return (
    <OnboardingShell copy={copy} current={0} saveAndExitHref="#">
      <form noValidate onSubmit={(e) => e.preventDefault()} className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-sm">
          <h1 className="text-title-lg font-title">{t.title}</h1>
          <p className="text-body text-muted-foreground">{t.intro}</p>
        </div>
        <Field label={t.name} htmlFor={`r5-name-${kind}`}>
          <Input id={`r5-name-${kind}`} defaultValue="Chez Mía" />
        </Field>
        <Field label={t.type} group>
          <ChoiceChips type="single" aria-label={t.type} options={venueTypes.map((v) => ({ value: v, label: copy.venueTypes[v] }))} value={type} onValueChange={setType} />
        </Field>

        {kind === "now" ? (
          <div className="flex flex-col gap-sm">
            <div className="grid gap-md sm:grid-cols-[1fr_11rem]">
              {addressField}
              <Field label={t.capacity} htmlFor="r5-cap-now">
                <Input id="r5-cap-now" inputMode="numeric" />
              </Field>
            </div>
            <p className="text-caption text-muted-foreground">{hint}</p>
          </div>
        ) : null}

        {kind === "chips" ? (
          <>
            {addressField}
            <Field label={t.capacity} group hint={hint}>
              <ChoiceChips type="single" aria-label={t.capacity} options={ranges} value={range} onValueChange={setRange} />
            </Field>
          </>
        ) : null}

        {kind === "dropdown" ? (
          <div className="grid gap-md sm:grid-cols-[1fr_11rem]">
            {addressField}
            <Field label={t.capacity} htmlFor="r5-cap-dropdown" hint={hint}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button id="r5-cap-dropdown" type="button" variant="outline" className="w-full justify-between font-normal">
                    {ranges.find((r) => r.value === range)?.label ?? "Choisir"}
                    <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-44">
                  <DropdownMenuRadioGroup value={range} onValueChange={setRange}>
                    {ranges.map((r) => (
                      <DropdownMenuRadioItem key={r.value} value={r.value}>
                        {r.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </Field>
          </div>
        ) : null}

        <Field label={t.description} htmlFor={`r5-description-${kind}`}>
          <CountedTextarea id={`r5-description-${kind}`} maxLength={2000} placeholder={t.descriptionPlaceholder} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <StepActions className="flex justify-end">
          <Button type="submit" size="lg">
            {t.next}
          </Button>
        </StepActions>
      </form>
    </OnboardingShell>
  );
}

// The screen in a phone-sized window: the page is the real story, so its layout reacts to the
// phone's width as it would in the app.
function OnPhone({ kind }: { kind: Kind }) {
  const id = `review-2026-12-03-round-5--screen-${kind === "now" ? "now" : kind}`;
  const scale = 0.8;
  return (
    <div className="flex flex-col gap-sm">
      <div className="overflow-hidden rounded-card border" style={{ width: 390 * scale, height: 844 * scale }}>
        <iframe
          title={`Capacity, ${kind}, on a phone`}
          src={`iframe.html?id=${id}&viewMode=story`}
          style={{ width: 390, height: 844, transform: `scale(${scale})`, transformOrigin: "0 0" }}
        />
      </div>
      <a href={`iframe.html?id=${id}&viewMode=story`} target="_blank" rel="noreferrer" className="text-caption text-primary underline">
        Open at laptop size (new tab)
      </a>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "capacity-on-screen",
    title: "Capacity as ranges, on the actual screen",
    problem:
      "Round 4 showed the capacity options on their own; you asked to see them on the real basics step before choosing. Capacity is a free number now, and its hint runs under the address on a laptop.",
    proposal:
      "Option A (recommended): five ranges as chips under the address, one tap, the same look as the venue type above. Option B: the ranges in a dropdown, in the place the number field is now, next to the address. Either way the hint sits under capacity only. Choosing either means a database change (a capacity range next to the number). Scroll inside each phone to see the whole step; the link opens it at laptop size.",
    refs: [
      "Round 2026-12-03 round 4, proposal 5 (set aside: “what do A and B look like on the actual screen?”)",
      "src/components/venue-onboarding/basics-step.tsx (the step as built, address suggestions included)",
      "Ranges to check with Le Truskel and La Dame de Canton",
    ],
    options: [
      { label: "Now", content: <OnPhone kind="now" /> },
      { label: "A: ranges as chips", content: <OnPhone kind="chips" />, highlight: true },
      { label: "B: ranges in a dropdown", content: <OnPhone kind="dropdown" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-03 Round 5",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-03-round-5",
    title: "Round 5: capacity on the venue's first step",
    date: "3 Dec 2026",
    intro: "Round 4 is applied: sign-up from the top with the terms under the button, Google's coloured G, and address suggestions. This round is the capacity question, on the real screen.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// The screens the round shows (and opens at laptop size).
export const ScreenNow: Story = { render: () => <Basics kind="now" /> };
export const ScreenChips: Story = { render: () => <Basics kind="chips" /> };
export const ScreenDropdown: Story = { render: () => <Basics kind="dropdown" /> };
