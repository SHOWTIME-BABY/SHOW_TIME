import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueProfileCopy } from "@/i18n/app/venue-profile";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { audienceCopy } from "@/i18n/app/audience";
import { profileSaveCopy } from "@/i18n/app/profile-save";
import { ArtistProfileEditor, type ArtistProfileValues } from "@/components/artist-profile/artist-profile-editor";
import { VenueProfileEditor } from "@/components/venue-profile/venue-profile-editor";
import { ArtistAppShell } from "@/components/artist-app/artist-app-shell";
import { VenueAppShell } from "@/components/venue-app/venue-app-shell";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import type { SaveMode } from "@/components/showtime/section-save";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { sampleVenueProfile } from "@/app/dev/fixtures/venue-profile";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (7 Dec 2026): Mía prefers a Save button to "Enregistré automatiquement" in the two
// profile editors. Every screen is the real editor in its real app frame, in French, with a change
// already made (a genre added, the venue type changed) so the unsaved state shows. Saving here is
// pretend: it waits half a second and succeeds.
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/): Mobbin's live search was
// out of reach (paid plan), so the refs are the saved Nov 2026 benchmark.

const fakeSave = () => new Promise<void>((resolve) => setTimeout(resolve, 500));

const artist: ArtistProfileValues = {
  name: "The Low End",
  city: "Paris",
  bio: "Trio garage de Paris. Sets courts et forts.",
  usualAudience: "30_to_70",
  photos: [{ id: "p1", src: "/photos/at-the-mic.jpg" }],
  members: [
    { id: "sam", name: "Sam", instruments: ["Chant", "Guitare"], needs: ["vocal-mic-dynamic"] },
    { id: "jo", name: "Jo", instruments: ["Basse"], needs: ["bass-combo-amp"] },
  ],
  genres: ["rock", "indie"],
  links: ["https://open.spotify.com/track/x"],
  needs: ["main-pa-speakers"],
  socials: [],
};

function Artist({ mode, section = "genres" }: { mode: SaveMode; section?: "basics" | "genres" }) {
  const shell = artistAppCopy("fr").shell;
  return (
    <ArtistAppShell copy={shell} active="profile" actName={artist.name} hrefs={{ calls: "#", applications: "#", inbox: "#", profile: "#", notifications: "#" }}>
      <ArtistProfileEditor
        copy={artistProfileEditorCopy("fr")}
        onboarding={artistOnboardingCopy("fr")}
        photoCopy={venueOnboardingCopy("fr")}
        audienceCopy={audienceCopy("fr")}
        genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
        popularGenres={["rock", "indie", "punk", "folk"]}
        genreCopy={venueAppCopy("fr").postCall.genres}
        equipment={equipmentTags.map((e) => ({ value: e.slug, label: e.label_fr }))}
        profile={artist}
        hrefs={{ profile: "#" }}
        initialSection={section}
        saveMode={mode}
        saveCopy={profileSaveCopy("fr")}
        onSave={fakeSave}
      />
    </ArtistAppShell>
  );
}

function Venue({ mode, section = "basics", contactButton }: { mode: SaveMode; section?: "basics" | "night"; contactButton?: string }) {
  const onboarding = venueOnboardingCopy("fr");
  const copy = venueProfileCopy("fr");
  return (
    <VenueAppShell
      copy={venueAppCopy("fr").shell}
      active="profile"
      venue={{ name: "La Dame de Canton", details: "Paris 13e · jauge 250", coverSrc: "/photos/at-the-mic.jpg" }}
      hrefs={{ calendar: "#", applicants: "#", inbox: "#", profile: "#", settings: "#" }}
    >
      <VenueProfileEditor
        copy={contactButton ? { ...copy, night: { ...copy.night, save: contactButton } } : copy}
        onboarding={onboarding}
        lang="fr"
        groups={groupEquipment(equipmentTags, onboarding, "fr")}
        models={groupModels(gearModels)}
        profile={sampleVenueProfile("fr")}
        initialSection={section}
        saveMode={mode}
        saveCopy={profileSaveCopy("fr")}
        onSave={fakeSave}
      />
    </VenueAppShell>
  );
}

// The screen at laptop (1280 × 860) or phone (390 × 844) size, shrunk to fit its column.
function Frame({ id, label, phone = false }: { id: string; label: string; phone?: boolean }) {
  const [w, h] = phone ? [390, 844] : [1280, 860];
  const [scale, setScale] = useState(0.4);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / w));
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);
  const src = `iframe.html?id=review-2026-12-07-round-1--${id}&viewMode=story`;
  return (
    <figure className="flex min-w-0 flex-col gap-xs">
      <figcaption className="text-caption text-muted-foreground">{label}</figcaption>
      <div ref={box} className="relative w-full overflow-hidden rounded-card border" style={{ height: h * scale }}>
        <iframe title={label} src={src} className="absolute top-0 left-0" style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "0 0" }} />
      </div>
      <a href={src} target="_blank" rel="noreferrer" className="text-caption text-primary underline">
        Open full size and try it (new tab)
      </a>
    </figure>
  );
}

// Laptop and phone side by side (the phone a third as wide).
function Pair({ children }: { children: React.ReactNode }) {
  return <div className="grid items-start gap-md md:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]">{children}</div>;
}

function Screens({ mode, ask }: { mode: SaveMode; ask?: string }) {
  return (
    <div className="flex flex-col gap-lg">
      <Pair>
        <Frame id={`artist-${mode}`} label="Artist · laptop: Punk added in Genres" />
        <Frame id={`artist-${mode}`} label="Artist · phone: the same, in Genres" phone />
      </Pair>
      <Pair>
        <Frame id={`venue-${mode}`} label="Venue · laptop: the type changed to Café-concert" />
        <Frame id={`venue-${mode}-phone`} label={mode === "section" ? "Venue · phone: the type changed, then back to the list → asks" : "Venue · phone: the type changed, then back to the list"} phone />
      </Pair>
      {ask ? <Frame id={`artist-${mode}-ask`} label={ask} /> : null}
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "save-model",
    title: "How the profile editors save",
    problem:
      "Both editors save every change by themselves (« Enregistré automatiquement · à l’instant »). You’d rather save on purpose, with a button: it’s clearer when a change counts, and a half-typed bio never goes out.",
    proposal:
      "Option A (recommended): each section saves on its own. « Annuler / Enregistrer » sit at the bottom of the open section’s card, active only once that section changed; the section gets a pink dot in the list, the header says « Modifications non enregistrées », and switching section or leaving asks « Enregistrer / Ne pas enregistrer ». It fits the list-of-sections layout: one section open, one Save. Option B: one bar at the bottom of the screen (« Modifications non enregistrées · Annuler · Enregistrer ») that appears once anything changed and saves every changed section at once; you can move between sections freely, each changed one has a dot, and only leaving the page asks.",
    refs: [
      "Benchmark venues.md §1 (Zillow, Airtasker): “each section saves on its own”, step list on the left (top-10 decision 1)",
      "Airtasker listing images (annotations.md, Airtasker 5): the form’s own footer under the section → option A’s buttons",
      "OpenSea media form (annotations.md, OpenSea 5): “Primary in the bottom bar, fixed bottom-right” → option B",
      "Upwork / LinkedIn job pages (artists.md §3): an action footer that stays on screen → option B",
      "Behance creative fields, Spotify email step (artists.md §1): the button stays disabled until there’s something to send → Save disabled until a change",
      "Airbnb listing editor (annotations.md, Airbnb 3–4): each detail opens its own editor, then a “3 photos added” toast",
      "Not found in the benchmark: an unsaved-changes dialog (Mobbin search out of reach), so its wording is ours",
    ],
    stacked: true,
    options: [
      {
        label: "Now: saves automatically",
        content: <Screens mode="auto" />,
      },
      {
        label: "A: save per section",
        highlight: true,
        content: <Screens mode="section" ask="Artist · laptop: Genres changed, then a click on Photos → asks" />,
      },
      {
        label: "B: one save bar",
        content: <Screens mode="bar" ask="Artist · laptop: L’essentiel and Genres changed, then a click on « Voir le profil » → asks" />,
      },
    ],
  },
  {
    id: "contact-button",
    title: "« Enregistrer le contact » in Le soir du concert",
    problem:
      "With a Save button, the venue’s Le soir du concert section would have two « Enregistrer »: the small form that adds a contact (« Enregistrer le contact ») and the section’s Save. Adding a contact only puts it in the list; the section’s Save is what keeps it.",
    proposal:
      "If you pick A or B, rename the small form’s button « Ajouter le contact » (and keep « Annuler »), so « Enregistrer » only ever means saving. Both screens show option A, where the clash is plainest: the form’s button sits right above the section’s « Enregistrer ».",
    beforeLabel: "Now: « Enregistrer le contact »",
    afterLabel: "Proposed: « Ajouter le contact »",
    before: <Frame id="venue-contact-now" label="Venue · laptop: Le soir du concert, « Ajouter un contact » clicked (shown with option A’s Save)" />,
    after: <Frame id="venue-contact-renamed" label="The same, the form’s button renamed" />,
    refs: ["src/i18n/app/venue-profile.ts (night.save)", "Decision 2 Dec 2026: « Enregistrer le contact » in Post a Call saves the contact right away (commit 6e15121): that one stays"],
  },
];

const meta = {
  title: "Review/2026-12-07 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-07-round-1",
    title: "Round 1: a Save button in the profile editors",
    date: "7 Dec 2026",
    intro:
      "The venue and artist profile editors, on real data under /dev/app/<lang>/profile, now save automatically. Here are the two ways to save with a button instead, next to how it works now, on the real editors in their app frames, laptop and phone. Each screen already has a change made (a genre added, the venue type changed); open one full size to type, switch sections and press the buttons (saving is pretend here). Nothing is saved for real until you pick: then the chosen option goes on both editors.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// The screens the round shows, each with a change already made.
const addPunk: Story["play"] = async ({ canvas }) => {
  await userEvent.click(await canvas.findByRole("button", { name: "Punk" }));
};
// Clicks rather than typing: typed text from a play doesn't always reach React in a live browser.
const changeType: Story["play"] = async ({ canvas }) => {
  await userEvent.click(await canvas.findByRole("radio", { name: "Café-concert" }));
  await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent(/non enregistrées|automatiquement/));
};

export const ArtistAuto: Story = { render: () => <Artist mode="auto" />, play: addPunk };
export const ArtistSection: Story = { render: () => <Artist mode="section" />, play: addPunk };
export const ArtistBar: Story = { render: () => <Artist mode="bar" />, play: addPunk };

export const ArtistSectionAsk: Story = {
  render: () => <Artist mode="section" />,
  play: async (context) => {
    await addPunk(context);
    await userEvent.click(context.canvas.getByRole("tab", { name: /Photos/ }));
    await expect(await screen.findByRole("dialog", { name: "Enregistrer vos modifications ?" })).toHaveTextContent("« Genres »");
  },
};

export const ArtistBarAsk: Story = {
  render: () => <Artist mode="bar" section="basics" />,
  play: async (context) => {
    const { canvas } = context;
    await userEvent.click(await canvas.findByRole("radio", { name: "70 à 150 personnes" }));
    await userEvent.click(canvas.getByRole("tab", { name: /Genres/ }));
    await addPunk(context);
    await userEvent.click(canvas.getByRole("link", { name: "Voir le profil" }));
    await expect(await screen.findByRole("dialog")).toHaveTextContent("« L’essentiel » et « Genres »");
  },
};

export const VenueAuto: Story = { render: () => <Venue mode="auto" />, play: changeType };
export const VenueSection: Story = { render: () => <Venue mode="section" />, play: changeType };
export const VenueBar: Story = { render: () => <Venue mode="bar" />, play: changeType };

// Phones open on the list of sections: edit L'essentiel, then come back to the list.
const venuePhone =
  (mode: SaveMode): Story["play"] =>
  async (context) => {
    const { canvas } = context;
    // Only at phone width is there a back button; at laptop width the list is always there.
    if (window.innerWidth >= 1024) return changeType(context);
    await userEvent.click(await canvas.findByRole("tab", { name: /L’essentiel/ }));
    await changeType(context);
    await userEvent.click(canvas.getByRole("button", { name: venueProfileCopy("fr").title }));
    if (mode === "section") await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
  };
export const VenueAutoPhone: Story = { render: () => <Venue mode="auto" />, play: venuePhone("auto") };
export const VenueSectionPhone: Story = { render: () => <Venue mode="section" />, play: venuePhone("section") };
export const VenueBarPhone: Story = { render: () => <Venue mode="bar" />, play: venuePhone("bar") };

// Proposal 2: the add-contact form open, under option A's Save.
const openContactForm: Story["play"] = async ({ canvas }) => {
  await userEvent.click(await canvas.findByRole("button", { name: "Ajouter un contact" }));
};
export const VenueContactNow: Story = { render: () => <Venue mode="section" section="night" />, play: openContactForm };
export const VenueContactRenamed: Story = { render: () => <Venue mode="section" section="night" contactButton="Ajouter le contact" />, play: openContactForm };
