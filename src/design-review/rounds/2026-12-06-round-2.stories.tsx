import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { audienceCopy } from "@/i18n/app/audience";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { ArtistProfileEditor } from "@/components/artist-profile/artist-profile-editor";
import { PastGigSheet } from "@/components/artist-profile/past-gigs-editor";
import { ArtistOnboarding } from "@/components/artist-onboarding/artist-onboarding";
import { ArtistProfile } from "@/components/artist-app/artist-profile";
import { StatusBadge, type PastGigStatus } from "@/components/showtime/status-badge";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { sampleProfile, samplePastGigs } from "@/app/dev/fixtures/artist-calls";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (6 Dec 2026), from the past gigs sprint: a past gig is now a venue, its town and a date,
// with proof that Claude checks daily; it's public once checked (decision 6 Dec 2026). New: the
// list in L'essentiel, the sheet to add a gig and its proof, a third StatusBadge group, the gigs
// awaiting proof on the act's own profile, and onboarding's optional step. All real components,
// in French, on sample data.

const lang = "fr";
const towns = async () => [{ name: "Paris", area: "Île-de-France", lat: 48.86, lng: 2.35 }];

function Editor() {
  const gigs = samplePastGigs(lang);
  return (
    <ArtistProfileEditor
      copy={artistProfileEditorCopy(lang)}
      onboarding={artistOnboardingCopy(lang)}
      photoCopy={venueOnboardingCopy(lang)}
      audienceCopy={audienceCopy(lang)}
      genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
      popularGenres={["rock", "indie", "punk"]}
      genreCopy={venueAppCopy(lang).postCall.genres}
      equipment={equipmentTags.map((e) => ({ value: e.slug, label: e.label_fr }))}
      profile={{
        name: "The Low End",
        city: "Paris",
        bio: "Trio garage de Paris. Sets courts et forts.",
        usualAudience: "30_to_70",
        photos: [{ id: "p1", src: "/photos/at-the-mic.jpg" }],
        members: [{ id: "sam", name: "Sam", instruments: ["Chant", "Guitare"], needs: [] }],
        genres: ["rock"],
        links: ["https://open.spotify.com/track/x"],
        needs: [],
        socials: [],
      }}
      hrefs={{ profile: "#" }}
      pastGigCount={gigs.length}
      pastGigs={<PastGigsSample copy={pastGigsCopy(lang)} lang={lang} gigs={gigs} today="2026-12-06" searchTowns={towns} />}
    />
  );
}

function Sheet() {
  const gig = samplePastGigs(lang).find((g) => g.status === "rejected")!;
  return <PastGigSheet copy={pastGigsCopy(lang)} open gig={gig} today="2026-12-06" searchTowns={towns} onOpenChange={() => {}} onSave={async () => {}} onRemove={async () => {}} />;
}

function OwnProfile() {
  return <ArtistProfile copy={artistAppCopy(lang)} lang={lang} profile={sampleProfile(lang)} gigs={[]} today="2026-12-06" hrefs={{ edit: "#", settings: "#" }} />;
}

function Onboarding() {
  return (
    <ArtistOnboarding
      copy={artistOnboardingCopy(lang)}
      lang={lang}
      genres={[]}
      equipment={[]}
      calls={[]}
      hrefs={{ calls: "#", photo: "#" }}
      onFinish={() => {}}
      initialStep={5}
      pastGigs={{
        copy: pastGigsCopy(lang).onboarding,
        editor: <PastGigsSample copy={pastGigsCopy(lang)} lang={lang} gigs={samplePastGigs(lang).slice(1, 3)} today="2026-12-06" searchTowns={towns} bare />,
      }}
    />
  );
}

const statuses: PastGigStatus[] = ["waiting_for_proof", "to_check", "unsure", "valid", "rejected"];
function Badges() {
  return (
    <div className="flex flex-col gap-md p-inset-md">
      {(["fr", "en"] as const).map((l) => (
        <div key={l} className="flex flex-wrap gap-sm">
          {statuses.map((s) => (
            <StatusBadge key={s} group="pastGig" status={s} lang={l} />
          ))}
        </div>
      ))}
    </div>
  );
}

// A screen at a given size (laptop 1280 × 1000 or phone 375 × 812), shrunk to fit its column.
function Framed({ id, label, width = 1280, height = 1000 }: { id: string; label: string; width?: number; height?: number }) {
  const [scale, setScale] = useState(0.5);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);
  return (
    <div className="flex min-w-0 flex-col gap-sm">
      <div ref={box} className="relative w-full overflow-hidden rounded-card border" style={{ height: height * scale }}>
        <iframe title={label} src={`iframe.html?id=${id}&viewMode=story`} className="absolute top-0 left-0" style={{ width, height, transform: `scale(${scale})`, transformOrigin: "0 0" }} />
      </div>
      <a href={`iframe.html?id=${id}&viewMode=story`} target="_blank" rel="noreferrer" className="text-caption text-primary underline">
        Open full size (new tab)
      </a>
    </div>
  );
}

const refs = ["docs/context.md, decisions 28 Nov and 6 Dec 2026 (past gigs with proof)", "docs/data-model.md, PastGig"];

const proposals: Proposal[] = [
  {
    id: "past-gigs-list",
    title: "Past gigs in L’essentiel: one row per gig",
    problem: "A past gig is now a venue, its town and a date, with proof. The field of venue names (round 1, option A) can’t hold a date or show where the proof stands.",
    proposal:
      "Same place (L’essentiel, under the usual audience). Each gig is a row: venue, town · date, its status, and « Ajouter une preuve » while it needs one (none yet, or rejected: the reason shows under it). The row opens the gig to change it; « Ajouter un concert » adds one. Each gig saves on its own, with Enregistrer, since a video can take a while to send.",
    refs: [...refs, "src/components/artist-profile/past-gigs-editor.tsx (PastGigsEditor)"],
    stacked: true,
    options: [{ label: "As built", content: <Framed id="review-2026-12-06-round-2--screen-editor" label="Editor, L'essentiel" />, highlight: true }],
  },
  {
    id: "past-gig-sheet",
    title: "Adding a gig and its proof: a side panel",
    problem: "Proof can be a file (poster, screenshot, photos, a video) or a link, and the act may send it later.",
    proposal:
      "The same side panel as the gear details: Lieu, Ville (towns suggested), Date (no date in the future), then « Preuve (facultatif) » with what counts as proof, a file (image, PDF or video, 50 Mo) or a link. A proof asks for the town and the date first: the check compares them. « Retirer ce concert » at the bottom left. Shown here on a rejected gig, opened from « Ajouter une preuve ».",
    refs: [...refs, "src/components/artist-profile/past-gigs-editor.tsx (PastGigSheet)", "Showtime / GearDetailsSheet (same layout)"],
    stacked: true,
    options: [{ label: "As built", content: <Framed id="review-2026-12-06-round-2--screen-sheet" label="Gig sheet" />, highlight: true }],
  },
  {
    id: "past-gig-badges",
    title: "Where a gig’s proof stands: a third StatusBadge group",
    problem: "The act needs to see which gigs wait on them, which wait on the check, and which are public.",
    proposal:
      "Same colour families as Calls and applications (ADR 0004): amber while it waits — outline « Preuve à ajouter » (the act’s move), filled « En vérification » (Claude’s), filled « Vérif. par l’équipe » (unsure or a partner venue: a person decides); pink « Vérifié » once public; grey « Non validé » with the reason beside it. Only the act sees badges; venues just see checked gigs.",
    refs: ["design-system/adr/0004-status-vocabulary.md (amended)", "src/components/showtime/status-badge.tsx (group pastGig)"],
    options: [{ label: "As built", content: <Badges />, highlight: true }],
  },
  {
    id: "own-profile",
    title: "On the act’s own profile: the gigs only it sees",
    problem: "Decision 6 Dec: until a gig’s proof is checked, only the act sees it, on its own profile, with an « Ajouter une preuve » button.",
    proposal:
      "Under Concerts: Showtime gigs, then checked gigs (« Avant Showtime »), then « Vous seul les voyez tant que leur preuve n’est pas vérifiée. » and the other gigs with their badge and « Ajouter une preuve », which opens that gig in the editor. « Voir comme un lieu » shows only checked ones.",
    refs: [...refs, "src/components/artist-app/artist-profile.tsx"],
    options: [{ label: "As built (phone)", content: <Framed id="review-2026-12-06-round-2--screen-own-profile" label="Own profile" width={375} height={1400} />, highlight: true }],
  },
  {
    id: "onboarding-step",
    title: "Onboarding: an optional step after Finish",
    problem: "Decision 6 Dec: gigs can be added in an optional onboarding step the act can skip. A gig belongs to a saved act, and onboarding saves the act on Finish.",
    proposal:
      "Right after Finish, before the matching Calls: « Où avez-vous joué ? », the same list and side panel, « Continuer » and « Passer pour l’instant ». It’s after the progress bar (5 steps stay 5) so sign-up doesn’t look longer.",
    refs: [...refs, "src/components/artist-onboarding/artist-onboarding.tsx (prop pastGigs)"],
    options: [{ label: "As built (phone)", content: <Framed id="review-2026-12-06-round-2--screen-onboarding" label="Onboarding step" width={375} height={812} />, highlight: true }],
  },
];

const meta = {
  title: "Review/2026-12-06 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-06-round-2",
    title: "Round 2: past gigs with proof",
    date: "6 Dec 2026",
    intro:
      "Past gigs are now a venue, a town and a date, with proof that Claude checks each day. Five new pieces of screen, all built on the test project; each is the real component on sample data. Pick « As built », or say what to change in the note.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// The screens the round shows.
export const ScreenEditor: Story = { render: () => <Editor /> };
export const ScreenSheet: Story = { render: () => <Sheet /> };
export const ScreenOwnProfile: Story = { render: () => <OwnProfile /> };
export const ScreenOnboarding: Story = { render: () => <Onboarding /> };
