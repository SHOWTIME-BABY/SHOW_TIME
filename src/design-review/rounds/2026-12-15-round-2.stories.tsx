import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { sampleVenueGig } from "@/app/dev/fixtures/venue-gig";
import { sampleArtist, sampleGig } from "@/app/dev/fixtures/artist-calls";
import { GigOverview, type VenueGigData } from "@/components/venue-gig/gig-overview";
import { GigPage } from "@/components/artist-app/gig-page";
import { VenueProfileEditor } from "@/components/venue-profile/venue-profile-editor";
import { venueProfileCopy } from "@/i18n/app/venue-profile";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { sampleVenueProfile } from "@/app/dev/fixtures/venue-profile";
import { PostCallForm } from "@/components/post-call/post-call-form";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { sampleCalls } from "@/app/dev/fixtures/artist-calls";
import { CallPage } from "@/components/artist-app/call-page";
import { ReviewRound, type Proposal } from "../review-round";

// Round 2 (15 Dec 2026): what round 2026-12-15-1 sent back, plus a gap Mía found testing. Every
// screen is the real component in French with sample data; only what a proposal is about changes.
//
// Benchmark (~/Documents/Showtime-references/mobbin-benchmark-2026-11/):
// - venues.md §5, Turo booked trip: « Next steps », each line a state and its own button.
// - venues.md §6, Eventbrite organiser home: what's missing, said in words.
// - venues.md §1, Airtasker listing images: a main-image upload area; our PhotoGrid's dashed Add tile.
// - artists.md, empty states (Railway, Vapi): faint line art, one line, the button is the brightest thing.
// - artists.md §6, Spotify lineup: dashed rows for open slots, where recommending happens.

type Proposed = React.ComponentProps<typeof GigOverview>["proposed"];
// Round 2's decisions became the Aperçu's defaults; every frame here starts from the look before,
// so each one still shows only what its proposal changes.
const before: Proposed = { suggestTimes: false, order: false, lineupOrder: false, perActLength: false, rememberTimes: false, communication: false };

const base = sampleVenueGig("fr", "#");
const noTimes: VenueGigData = {
  ...base,
  slots: base.slots.map(() => ({ start: "", end: "" })),
  acts: base.acts.map((a) => ({ ...a, soundcheck: undefined })),
  schedule: { ...base.schedule, soundchecks: undefined, firstSet: undefined },
};
const full: VenueGigData = {
  ...base,
  acts: [...base.acts, { id: "velours", name: "Velours", meta: "Garage rock · 3 personnes", photoSrc: "/photos/guitar-close.jpg", soundcheck: "17:45", messageHref: "#", kit: { bio: "Garage rock nerveux.", photos: ["/photos/guitar-close.jpg"], links: [{ platform: "Instagram", url: "https://instagram.com/" }], videos: [] } }],
};
// Three acts confirmed, no times yet, openers 40 min and the headliner 60 (proposal 8).
const fullNoTimes: VenueGigData = {
  ...full,
  setLengthMinutes: 40,
  headlinerLengthMinutes: 60,
  slots: full.slots.map(() => ({ start: "", end: "" })),
  acts: full.acts.map((a) => ({ ...a, soundcheck: undefined })),
  schedule: { ...full.schedule, soundchecks: undefined, firstSet: undefined },
};
const recommended: VenueGigData = {
  ...base,
  recommendations: [{ id: "rec-1", name: "Night Tram", meta: "Indie · 2 personnes", photoSrc: "/photos/stage-mic.jpg", by: "Les Marées" }],
};

// « Kit presse » as the kit's name in the proposals (round 1 named it; Mía didn't object to the name).
const fr = venueGigCopy("fr");
const presse = { ...fr, kit: { ...fr.kit, open: "Kit presse", label: "Kit presse de {name}" } };

function Overview({ gig = base, proposed }: { gig?: VenueGigData; proposed?: Proposed }) {
  return (
    <GigOverview
      copy={proposed?.kitLayout ? presse : fr}
      lang="fr"
      gig={gig}
      onReorder={fn()}
      onSetTimes={async () => true}
      onPosterChange={fn()}
      onRequestKit={fn()}
      onDownloadKit={fn()}
      onRecommendation={fn()}
      proposed={{ ...before, ...proposed }}
    />
  );
}

const gigFr = sampleGig("fr", "2026-09-12", "a-boule")!;
// The same concert with its bill full (three acts wanted), for proposal 7's roles.
const gigFull = { ...gigFr, application: { ...gigFr.application, call: { ...gigFr.application.call, desiredArtistCount: 3 } } };
function ActGig({ hidden, order, isFull = false }: { hidden: boolean; order?: "stage" | "billing"; isFull?: boolean }) {
  return <GigPage copy={artistAppCopy("fr")} lang="fr" gig={isFull ? gigFull : gigFr} backline={sampleArtist("fr").backline} today="2026-09-12" hrefs={{ back: "#", message: "#" }} acts={[]} orderHidden={hidden} lineupOrder={order ?? false} />;
}
const toBill: Story["play"] = async ({ canvas }) => {
  (await canvas.findByRole("heading", { name: /^(Ordre de passage|Programmation)$/ })).scrollIntoView({ block: "center" });
};

// Proposal 6: the profile's « Le soir du concert » with the usual times filled in.
function Profile() {
  const onboarding = venueOnboardingCopy("fr");
  return (
    <VenueProfileEditor
      copy={venueProfileCopy("fr")}
      onboarding={onboarding}
      lang="fr"
      groups={groupEquipment(equipmentTags, onboarding, "fr")}
      models={groupModels(gearModels)}
      profile={{ ...sampleVenueProfile("fr"), usualTimes: { loadIn: "17:30", doors: "20:00", setLength: "40", headliner: "60", changeover: "15", soundcheck: "30", curfew: "00:30" } }}
      initialSection="night"
      showUsualTimes
    />
  );
}

// Proposal 8: Post a Call with three acts, and an artist's view of the Date.
function PostCall({ setsFormat }: { setsFormat?: "lengths" | "format" }) {
  return (
    <PostCallForm
      copy={venueAppCopy("fr").postCall}
      lang="fr"
      today="2026-10-01"
      genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
      popularGenres={["folk", "electronic", "jazz"]}
      existingCallDates={[]}
      venue={{ name: "Le Petit Néon", coverSrc: "/photos/bass-in-the-haze.jpg" }}
      backline="Batterie, 4 micros, sono 2 kW, ampli guitare."
      editBacklineHref="#"
      closeHref="#"
      contacts={[]}
      onPublish={fn()}
      setsFormat={setsFormat ?? false}
    />
  );
}
const toLineup = (pick?: string) => async ({ canvas }: { canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"] }) => {
  await userEvent.click(canvas.getByRole("radio", { name: "3" }));
  if (pick) await userEvent.click(canvas.getByRole("radio", { name: pick }));
  canvas.getByRole("radio", { name: "3" }).scrollIntoView({ block: "start" });
};
const callsFr = sampleCalls("fr", "2026-09-12");
function ArtistCall({ sets }: { sets?: React.ComponentProps<typeof CallPage>["sets"] }) {
  const call = callsFr.find((c) => c.id === "supersonic-indie")!;
  return <CallPage copy={artistAppCopy("fr")} lang="fr" call={{ ...call, desiredArtistCount: 3, setLengthMinutes: sets?.format === "roles" ? sets.opener : 45 }} artist={sampleArtist("fr")} today="2026-09-12" backHref="#" sets={sets} />;
}

// A story of this round at laptop size (1280 × 860), shrunk to fit its column.
function Frame({ id, label }: { id: string; label: string }) {
  const [w, h] = [1280, 860];
  const [scale, setScale] = useState(0.4);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / w));
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);
  const src = `iframe.html?id=review-2026-12-15-round-2--${id}&viewMode=story`;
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

const pair = (a: { id: string; label: string }, b: { id: string; label: string }) => (
  <div className="grid gap-md md:grid-cols-2">
    <Frame {...a} />
    <Frame {...b} />
  </div>
);

const proposals: Proposal[] = [
  {
    id: "suggest-times",
    title: "Suggesting the times",
    problem:
      "The times window starts empty: the venue types every set and soundcheck by hand, though Showtime already knows the doors time (20:00), the set length (45 min) and how many acts play.",
    proposal:
      "Showtime suggests a schedule from what venues usually do: first set 30 min after doors, 15 min between acts, soundchecks in reverse order (headliner first, 30 min each, 20 from four acts) ending 15 min before doors. A line says how it was worked out and that anything can be changed. A: a « Proposer des horaires » button fills it in. B: the window opens already filled in (only while no time is set).",
    refs: [
      "Usual practice: reverse-order soundchecks, 15-minute changeovers",
      "Benchmark venues.md §5, Turo booked trip: the next step done for you, then checked",
      "Mía, round 2026-12-15-1 note on proposal 2",
    ],
    stacked: true,
    options: [
      { label: "Now: an empty window", content: <Frame id="suggest-now" label="Times window" /> },
      {
        label: "A: « Proposer des horaires » button",
        highlight: true,
        content: pair({ id: "suggest-button", label: "Times window: empty, with the button" }, { id: "suggest-button-clicked", label: "After pressing it" }),
      },
      { label: "B: opens filled in", content: pair({ id: "suggest-prefill", label: "Times window: already filled in" }, { id: "suggest-now", label: "(for comparison: today's empty window)" }) },
    ],
  },
  {
    id: "order",
    title: "Keeping the running order from the acts until it's decided",
    problem:
      "Acts see their position and set time from the moment they're confirmed, and the first confirmed is « 1 ». A band confirmed first can read itself as the opener, or as the headliner, then see itself moved. Today Act 1 sees « 1er sur 2 » before you've decided anything.",
    proposal:
      "Until the venue shares it, acts see the lineup by name only (« Programmation »), with « Ordre de passage à venir · Le Petit Néon le partage quand il est décidé ». On the Aperçu, a line says the acts don't see it yet, and the first and last acts are marked « Première partie » and « Tête d’affiche » once the bill is full. A: a « Partager avec les groupes » button shares the order and times together. B: saving the times shares it, with no extra step.",
    refs: [
      "Mía, round 2026-12-15-1 note on proposal 2: who opens and who headlines is the venue's call first",
      "Data model: would add `running_order_shared_at` on the Call; positions and times stay hidden from acts until then (database rule, security review)",
    ],
    stacked: true,
    options: [
      { label: "Now: acts see the order as soon as they're confirmed", content: pair({ id: "order-now-venue", label: "Venue: Aperçu" }, { id: "order-now-act", label: "Act: Gig page" }) },
      { label: "A: « Partager avec les groupes »", highlight: true, content: pair({ id: "order-share-venue", label: "Venue: Aperçu, bill full" }, { id: "order-hidden-act", label: "Act: Gig page, not shared yet" }) },
      { label: "B: shared when the times are saved", content: pair({ id: "order-times-venue", label: "Venue: Aperçu, bill full" }, { id: "order-hidden-act", label: "Act: Gig page, not shared yet" }) },
    ],
  },
  {
    id: "poster",
    title: "The poster's empty state",
    problem:
      "Round 1's version was a small « Ajouter » button on the row. I read your « image on the empty state » as the picture icon beside « Pas encore d’affiche » in « Ce que voient les groupes »: with no poster, nothing should look like one. Tell me if you meant something else.",
    proposal:
      "An empty poster is a dashed zone to click or drop the file on, with an upload icon, « Ajouter l’affiche » and the formats, as the profile's photo grid already does. Once added: a thumbnail, the file name and « Remplacer ». A: the zone sits under « Affiche du concert » in « Avant le concert ». B: the poster gets its own card under the checklist, and the row only ticks.",
    refs: [
      "Benchmark venues.md §1, Airtasker listing images: an upload area for the main image",
      "PhotoGrid's dashed Add tile (venue and artist profiles)",
      "Benchmark artists.md, empty states (Railway, Vapi): faint line art, one line, the action stands out",
    ],
    stacked: true,
    options: [
      { label: "Round 1: « Ajouter » button on the row", content: <Frame id="poster-r-1" label="Avant le concert" /> },
      { label: "A: dashed zone under the row", highlight: true, content: <Frame id="poster-row" label="Avant le concert" /> },
      { label: "B: its own card", content: <Frame id="poster-card" label="Side column" /> },
    ],
  },
  {
    id: "kit",
    title: "The press kit: state and action at first look",
    problem:
      "« Kit com » with an orange dot on one act doesn't say whether the kit is complete, what's missing, or what the button does. Round 1 wrote the state under the name but kept the same button, so the button still read as either.",
    proposal:
      "Separate the state from the action. A: on each act, a coloured badge « Kit presse · Complet » or « Kit presse · 2 manquant(s) », and a button that says what it does, « Voir le kit ». B: the kits leave the act rows for their own « Kits presse » card under « Avant le concert »: one line per act with its state in words (« Il manque une bio et des liens ») and the one action that fits, « Demander » or « Télécharger », like Turo's next steps. « Kit presse » stays as the name in both; say if you'd rather another.",
    refs: [
      "Benchmark venues.md §5, Turo booked trip: each step is a state plus its own button",
      "Benchmark venues.md §6, Eventbrite organiser home: what's missing in words",
      "StatusBadge / SectionNav: a state is a tick or an icon with a word, never a bare dot",
      "Venue interviews (docs/research/insights.md §5): bio, photos and links to announce the concert",
    ],
    stacked: true,
    options: [
      { label: "Now: « Kit com » with an orange dot", content: <Frame id="kit-now" label="Aperçu" /> },
      { label: "A: badge on the act + « Voir le kit »", content: <Frame id="kit-badge" label="Aperçu" /> },
      { label: "B: a « Kits presse » card, state and action per act", highlight: true, content: <Frame id="kit-checklist" label="Aperçu" /> },
    ],
  },
  {
    id: "usual-times",
    title: "Remembering the venue's usual times",
    problem:
      "Most venues run every concert on the same pattern (arrival, doors, set length, time between acts, soundcheck length, end), but Showtime asks for the times concert by concert and only knows the doors time and set length of each Date.",
    proposal:
      "The venue's usual times live in its profile, in « Le soir du concert » under « Vos horaires habituels », where they can always be changed, and proposal 1's suggestions use them. A: the venue fills them in there. B (recommended): the first time it saves a concert's times, the window offers « Garder ces horaires comme habituels » (ticked), with where to change them later; the profile then shows them filled in.",
    refs: [
      "Mía, 15 Dec 2026: store the venue's standard times, ask once they're first set, editable afterwards",
      "Profile « Le soir du concert » (decision 7 Dec 2026): what only confirmed acts need on the night",
      "Data model: would add the usual times to venue_profiles; a Date can still differ (doors time and set length stay on the Call)",
    ],
    stacked: true,
    options: [
      { label: "A: set in the profile", content: <Frame id="usual-profile" label="Profil › Le soir du concert" /> },
      {
        label: "B: asked when the times are first saved, then in the profile",
        highlight: true,
        content: pair({ id: "usual-ask", label: "Times window, first concert" }, { id: "usual-profile", label: "Profil › Le soir du concert" }),
      },
    ],
  },
  {
    id: "lineup-order",
    title: "Which way up the lineup reads: on stage, or on the poster",
    problem:
      "On a poster the headliner is on top and the openers below, though the headliner plays last. Our lists number the acts in stage order, so the opener sits on top as « 1 » and the headliner at the bottom: read like a poster, that's upside down, and an opener seeing itself first may think it headlines.",
    proposal:
      "Three ways. A: keep stage order (top = first on stage) but say so (« Du premier au dernier sur scène »), name the roles « Première partie » and « Tête d’affiche », and stress the headliner's row. B: poster order everywhere: headliner on top with a bigger photo, no numbers, and each act says « Joue à 22:30 » so the stage order stays clear. C (recommended): each side reads it the way it uses it: the venue's Aperçu in stage order (A), because it runs the evening hour by hour; the acts' Gig page in poster order (B), the way the concert is announced.",
    refs: [
      "Mía, 15 Dec 2026: on posters the act on top is the headliner, who plays last",
      "Benchmark artists.md §7, Spotify event lineup: headliner first, big photo tiles, then rows",
      "Benchmark artists.md §7, Shazam concert guide: practical facts and times first",
      "Proposal 2: roles appear once the bill is full",
    ],
    stacked: true,
    options: [
      { label: "Now: stage order, numbers only", content: pair({ id: "lineup-now-venue", label: "Venue: Aperçu" }, { id: "lineup-now-act", label: "Act: Gig page" }) },
      { label: "A: stage order, roles named", content: pair({ id: "lineup-stage-venue", label: "Venue: Aperçu" }, { id: "lineup-stage-act", label: "Act: Gig page" }) },
      { label: "B: poster order everywhere", content: pair({ id: "lineup-billing-venue", label: "Venue: Aperçu" }, { id: "lineup-billing-act", label: "Act: Gig page" }) },
      { label: "C: venue in stage order, acts in poster order", highlight: true, content: pair({ id: "lineup-stage-venue", label: "Venue: Aperçu" }, { id: "lineup-billing-act", label: "Act: Gig page" }) },
    ],
  },
  {
    id: "set-lengths",
    title: "Set lengths: a longer headliner, or a co-plateau",
    problem:
      "A Date has one set length for every act, but the headliner often plays longer (an opener 30–40 min, the headliner 60–90), and some nights are a co-plateau where every act plays the same and the order is settled later. Artists applying can't tell which they're applying for.",
    proposal:
      "When a Call wants several acts, Post a Call says how they share the evening and artists see it on the Date. A: two lengths, openers' and headliner's. B (recommended): first « Tête d’affiche et premières parties » (then the two lengths) or « Co-plateau » (one length, order decided later). Either way the times window gets a length per act (the headliner's longer once the lineup is full) and once times are suggested, a longer set moves the acts after it; the usual times (proposal 6) hold a headliner's set too.",
    refs: [
      "Mía, 15 Dec 2026: a headliner may play longer; Calls should say openers vs headliner, or co-plateau with the order decided later",
      "Proposal 7: the roles named once the lineup is full",
      "Data model: would add a format and a headliner's set length to Availability, and a length per act on the booked slot",
      "Open question: when artists apply, do they say which role they're after? Not in this round",
    ],
    stacked: true,
    options: [
      { label: "Now: one length for everyone", content: pair({ id: "sets-now-post", label: "Post a Call, 3 acts" }, { id: "sets-now-artist", label: "Artist: the Date" }) },
      { label: "A: openers' and headliner's lengths", content: pair({ id: "sets-lengths-post", label: "Post a Call, 3 acts" }, { id: "sets-roles-artist", label: "Artist: the Date" }) },
      {
        label: "B: headliner and openers, or co-plateau",
        highlight: true,
        content: (
          <div className="flex flex-col gap-md">
            {pair({ id: "sets-format-post", label: "Post a Call: headliner and openers" }, { id: "sets-roles-artist", label: "Artist: the Date" })}
            {pair({ id: "sets-coplateau-post", label: "Post a Call: co-plateau" }, { id: "sets-coplateau-artist", label: "Artist: the Date" })}
          </div>
        ),
      },
      { label: "With A or B: the times window, a length per act", content: <Frame id="sets-times" label="Times window, lineup full" /> },
    ],
  },
  {
    id: "recommendations",
    title: "Where the venue sees a recommended act",
    problem:
      "When an act on the bill recommends someone for the free spot, it's saved but no venue screen shows it, so you looked for it and found nothing.",
    proposal:
      "Recommendations show in the running order, right under the free spot they're for: the act, « Recommandé par Les Marées », and two buttons, « Ignorer » and « Proposer la place ». Proposing sends the act an offer it confirms like any other (the database step already exists); the recommended act hears nothing before that.",
    refs: [
      "Data model: Recommendation (pending_review → approved / dismissed), the act isn't told until the venue reviews it",
      "Benchmark artists.md §6, Spotify lineup: dashed open-slot rows, where recommending happens",
      "Wonder: Venue Drop Out Notice (a suggested act to confirm in one tap)",
    ],
    before: <Frame id="reco-now" label="Aperçu, one free spot" />,
    after: <Frame id="reco-proposed" label="Aperçu, one free spot" />,
  },
];

const meta = {
  title: "Review/2026-12-15 Round 2",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-15-round-2",
    title: "Round 2: the concert's Aperçu, again",
    date: "15 Dec 2026",
    intro:
      "What round 1 sent back (times, the poster, the kit), your notes on keeping the running order from the acts, on remembering usual times on which way up the lineup reads, and on headliner and co-plateau set lengths, and where recommended acts show. Real screens in French; open one full size to click it. Nothing is saved here.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

// 1. Suggested times, on a concert with no time set.
const openTimes: Story["play"] = async ({ canvas }) => {
  await userEvent.click(canvas.getByRole("button", { name: /les horaires/ }));
  await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
};
export const SuggestNow: Story = { render: () => <Overview gig={noTimes} />, play: openTimes };
export const SuggestButton: Story = {
  render: () => <Overview gig={noTimes} proposed={{ suggestTimes: "button" }} />,
  play: async (context) => {
    await openTimes(context);
    await expect(screen.getByRole("button", { name: "Proposer des horaires" })).toBeInTheDocument();
    await expect(screen.getByLabelText("Passage 1")).toHaveValue("");
  },
};
export const SuggestButtonClicked: Story = {
  render: () => <Overview gig={noTimes} proposed={{ suggestTimes: "button" }} />,
  play: async (context) => {
    await openTimes(context);
    await userEvent.click(screen.getByRole("button", { name: "Proposer des horaires" }));
    await expect(screen.getByLabelText("Passage 1")).toHaveValue("20:30");
    await expect(screen.getByLabelText("Passage 2")).toHaveValue("21:30");
  },
};
export const SuggestPrefill: Story = {
  render: () => <Overview gig={noTimes} proposed={{ suggestTimes: "prefill" }} />,
  play: async (context) => {
    await openTimes(context);
    await expect(screen.getByLabelText("Passage 1")).toHaveValue("20:30");
  },
};

// 2. The running order.
export const OrderNowVenue: Story = { render: () => <Overview gig={full} /> };
export const OrderNowAct: Story = { render: () => <ActGig hidden={false} /> };
export const OrderShareVenue: Story = {
  render: () => <Overview gig={full} proposed={{ order: "share" }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Première partie")).toBeVisible();
    await expect(canvas.getByText("Tête d’affiche")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Partager avec les groupes" })).toBeVisible();
  },
};
export const OrderTimesVenue: Story = { render: () => <Overview gig={full} proposed={{ order: "withTimes" }} /> };
export const OrderHiddenAct: Story = {
  render: () => <ActGig hidden />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Ordre de passage à venir")).toBeVisible();
    await expect(canvas.queryByText("21:30")).toBeNull();
  },
};

// 3. The poster, scrolled to « Avant le concert ».
const toChecklist: Story["play"] = async ({ canvas }) => {
  (await canvas.findByRole("heading", { name: "Avant le concert" })).scrollIntoView({ block: "start" });
};
export const PosterR1: Story = { render: () => <Overview proposed={{ poster: true }} />, play: toChecklist };
export const PosterRow: Story = {
  render: () => <Overview proposed={{ posterZone: "row" }} />,
  play: async (context) => {
    await toChecklist(context);
    await expect(context.canvas.getByText("Ajouter l’affiche")).toBeVisible();
  },
};
export const PosterCard: Story = { render: () => <Overview proposed={{ posterZone: "card" }} />, play: toChecklist };

// 4. The kit.
export const KitNow: Story = { render: () => <Overview /> };
export const KitBadge: Story = {
  render: () => <Overview proposed={{ kitLayout: "badge" }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Kit presse · 2 manquant/)).toBeVisible();
  },
};
export const KitChecklist: Story = {
  render: () => <Overview proposed={{ kitLayout: "checklist" }} />,
  play: async (context) => {
    await toChecklist(context);
    await expect(context.canvas.getByText("Kits presse")).toBeVisible();
    await expect(context.canvas.getByRole("button", { name: "Demander The Low End" })).toBeVisible();
  },
};

// 5. Recommendations.
export const RecoNow: Story = { render: () => <Overview gig={recommended} /> };
export const RecoProposed: Story = {
  render: () => <Overview gig={recommended} proposed={{ recommendations: true }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Recommandé par Les Marées/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Proposer la place" })).toBeVisible();
  },
};

// 6. Usual times.
export const UsualProfile: Story = {
  render: () => <Profile />,
  play: async ({ canvas }) => {
    (await canvas.findByRole("heading", { name: "Vos horaires habituels" })).scrollIntoView({ block: "center" });
    await expect(canvas.getByLabelText("Ouverture")).toHaveValue("20:00");
  },
};
export const UsualAsk: Story = {
  render: () => <Overview gig={noTimes} proposed={{ suggestTimes: "button", rememberTimes: true }} />,
  play: async (context) => {
    await openTimes(context);
    await userEvent.click(screen.getByRole("button", { name: "Proposer des horaires" }));
    await expect(screen.getByRole("checkbox", { name: /Garder ces horaires comme habituels/ })).toBeChecked();
  },
};

// 7. Which way up the lineup reads.
export const LineupNowVenue: Story = { render: () => <Overview gig={full} /> };
export const LineupNowAct: Story = { render: () => <ActGig hidden={false} isFull />, play: toBill };
export const LineupStageVenue: Story = {
  render: () => <Overview gig={full} proposed={{ lineupOrder: "stage" }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Tête d’affiche")).toBeVisible();
  },
};
export const LineupStageAct: Story = { render: () => <ActGig hidden={false} order="stage" isFull />, play: toBill };
export const LineupBillingVenue: Story = {
  render: () => <Overview gig={full} proposed={{ lineupOrder: "billing" }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Joue à 22:30")).toBeVisible();
  },
};
export const LineupBillingAct: Story = {
  render: () => <ActGig hidden={false} order="billing" isFull />,
  play: async (context) => {
    await toBill(context);
    await expect(context.canvas.getByText("Joue à 22:30")).toBeVisible();
  },
};

// 8. Set lengths.
export const SetsNowPost: Story = { render: () => <PostCall />, play: toLineup() };
export const SetsLengthsPost: Story = { render: () => <PostCall setsFormat="lengths" />, play: toLineup() };
export const SetsFormatPost: Story = {
  render: () => <PostCall setsFormat="format" />,
  play: async (context) => {
    await toLineup()(context);
    await expect(context.canvas.getByLabelText("Set de la tête d’affiche")).toHaveValue("60");
  },
};
export const SetsCoplateauPost: Story = {
  render: () => <PostCall setsFormat="format" />,
  play: async (context) => {
    await toLineup("Co-plateau")(context);
    await expect(context.canvas.queryByLabelText("Set de la tête d’affiche")).toBeNull();
  },
};
export const SetsNowArtist: Story = { render: () => <ArtistCall /> };
export const SetsRolesArtist: Story = {
  render: () => <ArtistCall sets={{ format: "roles", opener: 40, headliner: 60 }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("40–60 min")).toBeVisible();
  },
};
export const SetsCoplateauArtist: Story = { render: () => <ArtistCall sets={{ format: "coplateau" }} /> };
export const SetsTimes: Story = {
  render: () => <Overview gig={fullNoTimes} proposed={{ suggestTimes: "button", perActLength: true }} />,
  play: async (context) => {
    await openTimes(context);
    await userEvent.click(screen.getByRole("button", { name: "Proposer des horaires" }));
    await expect(screen.getAllByLabelText("Durée (min)").map((i) => (i as HTMLInputElement).value)).toEqual(["40", "40", "60"]);
    // A longer opener pushes the next act back: 20:30 + 50 + 15 = 21:35.
    const [first] = screen.getAllByLabelText("Durée (min)");
    await userEvent.clear(first);
    await userEvent.type(first, "50");
    await expect(screen.getByLabelText("Passage 2")).toHaveValue("21:35");
  },
};
