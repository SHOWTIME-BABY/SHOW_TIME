import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { artistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { audienceCopy } from "@/i18n/app/audience";
import { ArtistProfileEditor, type ArtistProfileValues } from "@/components/artist-profile/artist-profile-editor";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (6 Dec 2026), from the profiles sprint: the artist profile editor now saves for real, and
// it needed a place to edit the venues an act played before Showtime (previous_gigs), which had no
// field. Both options are the real editor, in French, at laptop size.

const profile: ArtistProfileValues = {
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

function Editor({ placement }: { placement: "basics" | "section" }) {
  return (
    <ArtistProfileEditor
      copy={artistProfileEditorCopy("fr")}
      onboarding={artistOnboardingCopy("fr")}
      photoCopy={venueOnboardingCopy("fr")}
      audienceCopy={audienceCopy("fr")}
      genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
      popularGenres={["rock", "indie", "punk"]}
      genreCopy={venueAppCopy("fr").postCall.genres}
      equipment={equipmentTags.map((e) => ({ value: e.slug, label: e.label_fr }))}
      profile={profile}
      hrefs={{ profile: "#" }}
      pastGigsIn={placement}
      // Since round 2 the field is the past gigs list with proof (it was venue names only).
      pastGigCount={2}
      pastGigs={
        <PastGigsSample
          copy={pastGigsCopy("fr")}
          lang="fr"
          today="2026-12-06"
          gigs={[
            { id: "a", venueName: "La Maroquinerie", status: "waiting_for_proof" },
            { id: "b", venueName: "Supersonic", status: "waiting_for_proof" },
          ]}
        />
      }
      initialSection={placement === "section" ? "gigs" : "basics"}
    />
  );
}

// The screen at laptop size (1280 × 1000), shrunk to fit its column whatever the window's width.
function AtLaptopSize({ id, label }: { id: string; label: string }) {
  const [scale, setScale] = useState(0.5);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 1280));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="flex min-w-0 flex-col gap-sm">
      <div ref={box} className="relative w-full overflow-hidden rounded-card border" style={{ height: 1000 * scale }}>
        <iframe title={label} src={`iframe.html?id=${id}&viewMode=story`} className="absolute top-0 left-0" style={{ width: 1280, height: 1000, transform: `scale(${scale})`, transformOrigin: "0 0" }} />
      </div>
      <a href={`iframe.html?id=${id}&viewMode=story`} target="_blank" rel="noreferrer" className="text-caption text-primary underline">
        Open full size (new tab)
      </a>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "past-gigs-placement",
    title: "Where an act edits the venues it played before Showtime",
    problem:
      "The profile shows “Also played at …” and venues see “2 previous gigs” on an application, but the editor had no field for it, so an act could never fill it in.",
    proposal:
      "Option A (built): a field in L’essentiel, under the usual audience. Type a venue, Ajouter (or Entrée), × to remove. Venues read the audience and the past gigs side by side on an application, so they sit together. Option B: the same field as a section of its own, “Concerts passés”, after Musique et vidéos; it gets its own tick and the completeness card asks for it.",
    refs: [
      "docs/data-model.md, ArtistProfile.previous_gigs",
      "Decision log 25 Nov 2026: “Also played at …” on the profile",
      "src/components/artist-profile/artist-profile-editor.tsx (PastGigsEditor, prop pastGigsIn)",
    ],
    stacked: true,
    options: [
      { label: "A: in L’essentiel", content: <AtLaptopSize id="review-2026-12-06-round-1--screen-in-basics" label="Past gigs in Basics" />, highlight: true },
      { label: "B: a section of its own", content: <AtLaptopSize id="review-2026-12-06-round-1--screen-own-section" label="Past gigs as a section" /> },
    ],
  },
];

const meta = {
  title: "Review/2026-12-06 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-06-round-1",
    title: "Round 1: past gigs in the artist profile editor",
    date: "6 Dec 2026",
    intro:
      "The venue and artist profile editors now save to the test project. One choice came up: where an act fills in the venues it played before Showtime. Option A is what's built; picking B is a small change.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// The screens the round shows.
export const ScreenInBasics: Story = { render: () => <Editor placement="basics" /> };
export const ScreenOwnSection: Story = { render: () => <Editor placement="section" /> };
