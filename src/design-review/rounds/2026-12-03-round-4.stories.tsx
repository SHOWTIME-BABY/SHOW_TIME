import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { CheckIcon, ChevronDownIcon, MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AppLogo } from "@/components/showtime/app-logo";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { cn } from "@/lib/utils";
import { ReviewRound, type Proposal } from "../review-round";

// Round 4 (3 Dec 2026): what Mía noticed signing up as a venue on the test project: spacing when a
// screen has few elements, the Google button without Google's logo, the address with no
// suggestions, and capacity as a free number. References from the Nov 2026 benchmark
// (~/Documents/Showtime-references/mobbin-benchmark-2026-11).

const s = artistOnboardingCopy("en").signUp;
const v = venueOnboardingCopy("en");

function Frame({ children, caption, wide }: { children: React.ReactNode; caption?: string; wide?: boolean }) {
  return (
    <figure className="flex flex-col gap-sm">
      <div className={cn("relative flex flex-col overflow-hidden rounded-card border bg-background", wide ? "h-110 w-full max-w-150" : "h-176 w-full max-w-80")}>{children}</div>
      {caption ? <figcaption className={cn("text-caption text-muted-foreground", wide ? "max-w-150" : "max-w-80")}>{caption}</figcaption> : null}
    </figure>
  );
}

// Google's "G" in its own colours: Google's sign-in guidelines ask for the logo on the button.
function GoogleG() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0">
      <path fill="#FBBC05" d="M43.6 20.1H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#EA4335" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#34A853" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#4285F4" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function GoogleButton({ logo }: { logo: "now" | "ours" | "google" }) {
  if (logo === "google")
    // Google's own dark button: #131314 fill, #8E918F outline, white label (Google Identity branding guidelines).
    return (
      <button type="button" className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#8E918F] bg-[#131314] text-label font-title text-[#E3E3E3]">
        <GoogleG />
        {s.google}
      </button>
    );
  return (
    <Button variant="secondary" size="lg" className="w-full">
      {logo === "ours" ? (
        <GoogleG />
      ) : (
        <span aria-hidden className="flex size-5 items-center justify-center rounded-full bg-foreground text-caption font-title text-background">
          G
        </span>
      )}
      {s.google}
    </Button>
  );
}

// ——— 1. Sign-up spacing ———

function SignUpScreen({ layout }: { layout: "bottom" | "top" | "center" }) {
  const head = (
    <div className="flex flex-col gap-md">
      <AppLogo layout="stacked" size="lg" />
      <h1 className="text-title-lg font-title">{s.title}</h1>
      <p className="text-body text-muted-foreground">{s.intro}</p>
    </div>
  );
  const actions = (
    <div className="flex flex-col gap-md">
      <GoogleButton logo="ours" />
      <p className="flex items-center gap-sm text-caption text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">{s.or}</p>
      <Field label={s.email} htmlFor={`r4-email-${layout}`} hint={s.noPassword}>
        <Input id={`r4-email-${layout}`} placeholder={s.emailPlaceholder} />
      </Field>
      <Button size="lg">{s.send}</Button>
    </div>
  );
  const terms = <p className="text-center text-caption text-muted-foreground">{s.terms}</p>;

  if (layout === "bottom")
    return (
      <div className="flex h-full flex-col p-inset-md">
        {head}
        <div className="mt-auto flex flex-col gap-md pt-xl">
          {actions}
          {terms}
        </div>
      </div>
    );
  if (layout === "top")
    return (
      <div className="flex h-full flex-col gap-xl p-inset-md">
        {head}
        {actions}
        <div className="mt-auto">{terms}</div>
      </div>
    );
  return (
    <div className="flex h-full flex-col justify-center gap-xl p-inset-md">
      {head}
      {actions}
      {terms}
    </div>
  );
}

// ——— 2. Onboarding step spacing (a step with few fields, on a laptop) ———

function ShortStep({ actions }: { actions: "pinned" | "follow" }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto px-inset-lg pt-lg">
      <div className="flex flex-col gap-6">
        <p className="text-caption font-title text-muted-foreground uppercase">Step 1 of 4</p>
        <h1 className="text-title-lg font-title">{v.basics.title}</h1>
        <Field label={v.basics.name} htmlFor={`r4-step-${actions}`}>
          <Input id={`r4-step-${actions}`} defaultValue="Chez Mía" />
        </Field>
      </div>
      <div className={cn("sticky bottom-0 flex justify-end border-t bg-background py-md", actions === "pinned" ? "mt-auto" : "mt-lg")}>
        <Button size="lg">{v.basics.next}</Button>
      </div>
    </div>
  );
}

// ——— 3. Address ———

function AddressField({ suggest, map }: { suggest?: boolean; map?: boolean }) {
  const [picked, setPicked] = useState(!suggest);
  const [text, setText] = useState(suggest ? "65 Bd. Ornano" : "65 Bd. Ornano");
  return (
    <div className="flex w-full max-w-96 flex-col gap-sm">
      <Field label={v.basics.address} htmlFor={`r4-address-${suggest ? (map ? "b" : "a") : "now"}`}>
        <Input id={`r4-address-${suggest ? (map ? "b" : "a") : "now"}`} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
      </Field>
      {suggest && !picked ? (
        <ul className="overflow-hidden rounded-card border bg-card">
          {[
            ["65 Boulevard Ornano", "75018 Paris"],
            ["65 Rue Ornano", "92190 Meudon"],
            ["65 Avenue Ornano", "20000 Ajaccio"],
          ].map(([street, town]) => (
            <li key={town}>
              <button
                type="button"
                onClick={() => {
                  setText(`${street}, ${town}`);
                  setPicked(true);
                }}
                className="flex w-full items-center gap-sm border-b px-inset-md py-3 text-left last:border-b-0 hover:bg-overlay-hover"
              >
                <MapPinIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-label font-title">{street}</span>
                  <span className="text-caption text-muted-foreground">{town}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {suggest && picked ? (
        <p className="flex items-center gap-xs text-caption text-muted-foreground">
          <CheckIcon aria-hidden className="size-4 text-primary" />
          Paris 18e: artists see this town, and it places you on the map.
        </p>
      ) : null}
      {map && picked ? (
        <div className="relative flex h-32 items-center justify-center rounded-card border bg-card text-caption text-muted-foreground">
          <MapPinIcon aria-hidden className="size-6 text-primary" />
          <span className="absolute bottom-2 left-3">Map of the address (illustration)</span>
        </div>
      ) : null}
      {suggest && !picked ? <p className="text-caption text-muted-foreground">Tap a suggestion.</p> : null}
    </div>
  );
}

// ——— 4. Capacity ———

const ranges = [
  { value: "under-50", label: "Under 50" },
  { value: "50-100", label: "50–100" },
  { value: "100-200", label: "100–200" },
  { value: "200-500", label: "200–500" },
  { value: "500-plus", label: "500+" },
];

function Capacity({ kind }: { kind: "now" | "chips" | "dropdown" }) {
  const [value, setValue] = useState("");
  const hint = "Optional. Artists filter by capacity, so it helps the right acts find you.";
  if (kind === "now")
    return (
      <div className="flex w-full max-w-120 flex-col gap-sm">
        <div className="grid grid-cols-[1fr_6rem] gap-sm">
          <Field label={v.basics.address} htmlFor="r4-cap-address">
            <Input id="r4-cap-address" defaultValue="65 Bd. Ornano" />
          </Field>
          <Field label={v.basics.capacity} htmlFor="r4-cap-now">
            <Input id="r4-cap-now" inputMode="numeric" />
          </Field>
        </div>
        <p className="text-caption text-muted-foreground">{hint}</p>
      </div>
    );
  if (kind === "chips")
    return (
      <div className="flex w-full max-w-120 flex-col gap-sm">
        <Field label={v.basics.capacity} group hint={hint}>
          <ChoiceChips type="single" aria-label={v.basics.capacity} value={value} onValueChange={setValue} options={ranges} />
        </Field>
      </div>
    );
  return (
    <div className="flex w-full max-w-120 flex-col gap-sm">
      <Field label={v.basics.capacity} htmlFor="r4-cap-dropdown" hint={hint}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button id="r4-cap-dropdown" variant="outline" className="w-56 justify-between font-normal">
              {ranges.find((r) => r.value === value)?.label ?? "Choose a range"}
              <ChevronDownIcon aria-hidden className="size-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuRadioGroup value={value} onValueChange={setValue}>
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
  );
}

const proposals: Proposal[] = [
  {
    id: "sign-up-spacing",
    title: "The sign-up screen has a hole in the middle",
    problem:
      "The Google and email buttons are pushed to the bottom of the screen, so on a tall phone or a laptop there's a big empty gap between the welcome text and the buttons, and the screen looks unfinished.",
    proposal:
      "Option A (recommended): everything stacks from the top, like Spotify's sign-up: logo, title, text, then Google and email right under it; the empty space falls below, where it reads as calm, and the terms sit at the bottom. Option B: the whole block is centred on the screen.",
    refs: [
      "A: Spotify sign-up (benchmark artists/onboarding-notif_Spotify_842eb41b, onboarding_Spotify_2ca9968b): content from the top, the button right under the field",
      "The benchmark has no “Google or email” screen; more references can be pulled from Mobbin if you want",
      "src/components/onboarding/sign-up.tsx",
    ],
    options: [
      { label: "Now", content: <Frame><SignUpScreen layout="bottom" /></Frame> },
      { label: "A: from the top", content: <Frame><SignUpScreen layout="top" /></Frame>, highlight: true },
      { label: "B: centred", content: <Frame><SignUpScreen layout="center" /></Frame> },
    ],
  },
  {
    id: "step-spacing",
    title: "Short onboarding steps leave the button far away",
    problem:
      "On a laptop, a step with few fields has its Continue button at the very bottom of the window, far from the fields. That's the 24 Nov decision (round 5: the button always in the same place, stuck to the bottom), and it looks odd when the step is short.",
    proposal:
      "Option A: Continue follows the last field when the step is short, and still sticks to the bottom of the screen when the step is longer than it, so it's never out of reach. This changes the 24 Nov decision: the button no longer sits at the same height on every step. Option B (recommended, the decision as it is): keep it at the bottom on every step.",
    refs: [
      "docs: design review 2026-11-24 round 5 (StepActions, src/components/venue-onboarding/step-actions.tsx)",
      "A: Spotify sign-up (button right under the field); Eventbrite create event (venues/post-call_Eventbrite_a8321be6): “Save and continue” at the bottom right of the window",
    ],
    options: [
      { label: "Now / B: always at the bottom", content: <Frame wide><ShortStep actions="pinned" /></Frame>, highlight: true },
      { label: "A: right after the fields", content: <Frame wide><ShortStep actions="follow" /></Frame> },
    ],
  },
  {
    id: "google-logo",
    title: "The Google button has a plain “G”",
    problem: "The button shows a home-made grey “G” instead of Google's logo. People look for the coloured G, and Google's sign-in guidelines ask for it.",
    proposal:
      "Option A (recommended): Google's coloured G in our own secondary button, so it matches the rest of Showtime. Option B: Google's own dark button (its colours and pill shape), which Google provides for dark sites.",
    refs: ["Google Identity: sign-in branding guidelines (the G logo, light/dark/neutral buttons)", "src/components/onboarding/sign-up.tsx"],
    options: [
      { label: "Now", content: <div className="w-full max-w-80"><GoogleButton logo="now" /></div> },
      { label: "A: coloured G, our button", content: <div className="w-full max-w-80"><GoogleButton logo="ours" /></div>, highlight: true },
      { label: "B: Google's dark button", content: <div className="w-full max-w-80"><GoogleButton logo="google" /></div> },
    ],
  },
  {
    id: "address-suggest",
    title: "The address doesn't suggest anything",
    problem:
      "The address is free text. We already work out the town from it when you continue (65 Bd. Ornano became Paris 18e), but you can't see that, and a typo or a missing town gives no town at all.",
    proposal:
      "Option A (recommended): addresses from the government's free address list as you type, like the artist's city; picking one fills it in full and shows the town artists will see. Option B: the same, plus a small map under the field to confirm the place (needs a map service; more work).",
    refs: [
      "A: our CityField (round 1, decision 3 Dec): same pattern, same government data",
      "B: Eventbrite create event (benchmark venues/post-call_Eventbrite_a8321be6): a map under the address confirms the place",
      "Data: data.geopf.fr/geocodage (free, no account), already used when the venue continues",
    ],
    options: [
      { label: "Now", content: <AddressField /> },
      { label: "A: suggestions as you type", content: <AddressField suggest />, highlight: true },
      { label: "B: suggestions + map", content: <AddressField suggest map /> },
    ],
  },
  {
    id: "capacity-ranges",
    title: "Capacity is a free number",
    problem:
      "Capacity asks for an exact number. Venues often only know roughly, and for filtering and for grouping venues we need ranges anyway. Its hint also runs under the address on a laptop, so it reads as if it were about the address.",
    proposal:
      "Option A (recommended): five ranges as chips, one tap, like the venue type just above. Option B: the same ranges in a dropdown, as you suggested. Either way the hint goes under capacity only. This departs from the benchmark (one number field, venues.md §1) and needs a database change: a capacity range column next to the number, which becomes optional for later.",
    refs: [
      "venues.md §1 (benchmark): “Capacity: one number input marked optional”",
      "The waitlist already asks venues their size: bar / small / medium (waitlist_signups.venue_kind)",
      "Ranges to check with Le Truskel and La Dame de Canton: under 50, 50–100, 100–200, 200–500, 500+",
    ],
    options: [
      { label: "Now", content: <Capacity kind="now" /> },
      { label: "A: ranges as chips", content: <Capacity kind="chips" />, highlight: true },
      { label: "B: ranges in a dropdown", content: <Capacity kind="dropdown" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-03 Round 4",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-03-round-4",
    title: "Round 4: first venue sign-up",
    date: "3 Dec 2026",
    intro: "What Mía noticed signing up as a venue on the test project: spacing, the Google button, the address and the capacity.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
