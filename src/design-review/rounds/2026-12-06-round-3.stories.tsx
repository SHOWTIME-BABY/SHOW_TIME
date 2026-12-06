import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useEffect, useRef, useState } from "react";
import { artistAppCopy } from "@/i18n/app/artist-app";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueCalendarCopy } from "@/i18n/app/venue-calendar";
import { PostCallForm } from "@/components/post-call/post-call-form";
import { CancelCallDialog } from "@/components/showtime/cancel-call-dialog";
import { CallFeed } from "@/components/artist-app/call-feed";
import { CallPage } from "@/components/artist-app/call-page";
import { Button } from "@/components/ui/button";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { sampleArtist, sampleCalls } from "@/app/dev/fixtures/artist-calls";
import { ReviewRound, type Proposal } from "../review-round";

// Round 3 (6 Dec 2026), from sprint 3 (a venue posts a Call, artists find it): the pieces that
// had no Wonder design. Editing a Call, the cancel dialog, the feed and Call page for logged-out
// visitors, and Apply switched off until applying is built. Real components, in French.

const lang = "fr";
const today = "2026-12-06";
const venue = { name: "Le Petit Néon", coverSrc: "/photos/bass-in-the-haze.jpg" };
const calls = sampleCalls(lang, today);
const call = calls.find((c) => !c.application)!;
const nobody = { actName: "", personName: "", personInstrument: "", lineup: [], genres: [], backline: [] };

function Edit() {
  return (
    <PostCallForm
      copy={venueAppCopy(lang).postCall}
      lang={lang}
      today={today}
      genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
      popularGenres={["rock", "indie", "folk"]}
      existingCallDates={["2026-12-20"]}
      venue={venue}
      backline="Batterie, 4 micros, sono 2 kW"
      editBacklineHref="#"
      closeHref="#"
      contacts={[]}
      initial={{ date: "2026-12-27", title: "Soirée folk", loadIn: "18:00", doors: "20:00", setLength: "45", closesOn: "2026-12-13", acts: 2, genres: ["folk"], minAudience: "", about: "", payType: "fixed_rate", amount: "120", split: "70", payTiming: "", perks: "", contact: "none" }}
      footer={<Button variant="ghost" className="w-full text-destructive hover:text-destructive">Annuler cette soirée</Button>}
      onPublish={() => {}}
    />
  );
}

// A venue with no saved contact, scrolled to « Le soir même ».
function NoContact({ contactEmpty }: { contactEmpty: "fields" | "button" }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelector("#call-load-in-notes")?.scrollIntoView({ block: "start" });
  }, []);
  return (
    <div ref={box}>
      <PostCallForm
        copy={venueAppCopy(lang).postCall}
        lang={lang}
        today={today}
        genres={genreTags.map((g) => ({ value: g.slug, label: g.label_fr }))}
        popularGenres={["rock", "indie", "folk"]}
        existingCallDates={[]}
        venue={venue}
        backline="Batterie, 4 micros, sono 2 kW"
        editBacklineHref="#"
        closeHref="#"
        contacts={[]}
        contactEmpty={contactEmpty}
        onPublish={() => {}}
      />
    </div>
  );
}

function Dialog({ applicants }: { applicants: number }) {
  return (
    <div className="p-inset-md">
      <CancelCallDialog copy={venueCalendarCopy(lang).cancelDialog} name="Soirée folk · dim. 27 déc." applicants={applicants} onConfirm={async () => false} trigger={<Button variant="outline">Annuler cette soirée</Button>} />
    </div>
  );
}

const visitorCalls = calls.map((c) => ({ ...c, application: undefined }));
function VisitorFeed() {
  return <CallFeed copy={artistAppCopy(lang)} lang={lang} calls={visitorCalls} today={today} cities={["Paris"]} city="Paris" genres={[]} hrefs={{ callBase: "#", notifications: "#" }} signUpHref="#" />;
}
function VisitorCall() {
  return <CallPage copy={artistAppCopy(lang)} lang={lang} call={{ ...call, perks: [] }} artist={nobody} today={today} backHref="#" signUpHref="#" />;
}
function ApplySoon() {
  const copy = artistAppCopy(lang);
  return <CallPage copy={copy} lang={lang} call={call} artist={sampleArtist(lang)} today={today} backHref="#" applyNote={copy.call.applySoon} />;
}

// A screen at a given size, shrunk to fit its column.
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

const proposals: Proposal[] = [
  {
    id: "edit-call",
    title: "Editing a Call: the Post a Call page, started from the Call",
    problem: "The Calendar's « Modifier » had nowhere to go: Wonder has Post a Call but no edit screen.",
    proposal:
      "The same page, filled in: « Modifier la date », one night only (picking another day moves it), « Enregistrer » instead of Publier, and « Annuler cette soirée » under it. Acts wanted can't go below the acts already confirmed. A saved deadline that has passed is kept as it is.",
    refs: ["src/components/post-call/post-call-form.tsx (initial, minActs, saving, saveError, footer)", "/dev/app/fr/calendar/<id>/edit"],
    stacked: true,
    options: [{ label: "As built", content: <Framed id="review-2026-12-06-round-3--screen-edit" label="Edit a Call" />, highlight: true }],
  },
  {
    id: "night-contact-empty",
    title: "Who acts call on the night, when the venue has no contact saved yet",
    problem:
      "With no saved contact, the field showed two chips, « Quelqu’un d’autre » and « Personne pour l’instant », with « Personne » picked: it felt strange, and nothing said who to add. Since your test, it opens Name / Rôle / Téléphone straight away (A).",
    proposal:
      "B: an empty state like your past gigs step (one sentence on who to add, one button, Better Stack in the benchmark): « Personne pour l’instant. Ajoutez la personne que les groupes appellent en arrivant : l’ingé son, le régisseur. » and « + Ajouter un contact », which opens the fields with « Retirer » under them. Once a contact is saved, the chips come back.",
    refs: [
      "src/components/post-call/post-call-form.tsx (contactEmpty)",
      "Benchmark: Better Stack empty state (shared/empty-state_BetterStack_7d097dec.jpg), artists.md « Empty states »",
      "Past gigs: « + Ajouter un concert » with no empty line (your note, 6 Dec)",
    ],
    stacked: true,
    options: [
      { label: "A · Fields open (live now)", content: <Framed id="review-2026-12-06-round-3--screen-contact-fields" label="Contact fields" /> },
      { label: "B · Empty state + button", content: <Framed id="review-2026-12-06-round-3--screen-contact-button" label="Contact empty state" />, highlight: true },
    ],
  },
  {
    id: "cancel-dialog",
    title: "Cancelling a night: a confirmation dialog",
    problem: "« Annuler cette soirée » in the List did nothing. Cancelling can't be undone and tells the acts who applied (notifications trigger).",
    proposal:
      "A short dialog: which night, that it leaves the calendar and the artists' feed but stays under « Annulées », how many acts who applied are told, then « La garder » / « Annuler la soirée » in red. No typing to confirm (that's for deleting an account).",
    refs: ["src/components/showtime/cancel-call-dialog.tsx", "docs/context.md, decision 18 Nov 2026"],
    options: [
      { label: "As built, nobody applied", content: <Framed id="review-2026-12-06-round-3--screen-dialog-empty" label="Dialog" width={560} height={420} />, highlight: true },
      { label: "As built, 3 applied", content: <Framed id="review-2026-12-06-round-3--screen-dialog-applied" label="Dialog" width={560} height={420} /> },
    ],
  },
  {
    id: "visitor-feed",
    title: "Logged-out visitors: the feed and a Call without the pay",
    problem: "Visitors may browse open Calls (21 Nov) but not see the pay (2 Dec). The feed and Call page were only designed for a signed-in act.",
    proposal:
      "Feed: the same cards with the AvailabilityCard's lock line « Inscrivez-vous pour voir le cachet », no bell, no frame. Call page: the same page; Rémunération becomes the lock link; the backline and audience match is hidden (there's no act); « Suivre » and the bottom button « S'inscrire pour candidater » lead to sign-up.",
    refs: ["Showtime / AvailabilityCard, pay.hidden", "src/components/artist-app/call-feed.tsx, call-page.tsx (signUpHref)"],
    options: [
      { label: "Feed (phone)", content: <Framed id="review-2026-12-06-round-3--screen-visitor-feed" label="Visitor feed" width={375} height={812} />, highlight: true },
      { label: "Call page (phone)", content: <Framed id="review-2026-12-06-round-3--screen-visitor-call" label="Visitor Call" width={375} height={812} /> },
    ],
  },
  {
    id: "apply-soon",
    title: "Until applying is built: Apply off, with a line saying why",
    problem: "Artists can now open real Calls, but applying is next sprint. Letting the sheet open would show « applied » without saving anything.",
    proposal: "« Candidater » stays where it is, greyed, with « La candidature arrive à la prochaine étape du test. » under the countdown. It goes away when applying is built.",
    refs: ["src/components/artist-app/call-page.tsx (applyNote)"],
    options: [{ label: "As built (phone)", content: <Framed id="review-2026-12-06-round-3--screen-apply-soon" label="Apply soon" width={375} height={812} />, highlight: true }],
  },
];

const meta = {
  title: "Review/2026-12-06 Round 3",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-06-round-3",
    title: "Round 3: posting Calls and finding them",
    date: "6 Dec 2026",
    intro:
      "Sprint 3 puts Calls on the test project: a venue posts, edits and cancels them, artists and visitors find them. Five pieces had no Wonder design (the night contact added after your test); each is the real component on sample data. Pick « As built », or say what to change in the note.",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};

export const ScreenEdit: Story = { render: () => <Edit /> };
export const ScreenContactFields: Story = { render: () => <NoContact contactEmpty="fields" /> };
export const ScreenContactButton: Story = { render: () => <NoContact contactEmpty="button" /> };
export const ScreenDialogEmpty: Story = { render: () => <Dialog applicants={0} /> };
export const ScreenDialogApplied: Story = { render: () => <Dialog applicants={3} /> };
export const ScreenVisitorFeed: Story = { render: () => <VisitorFeed /> };
export const ScreenVisitorCall: Story = { render: () => <VisitorCall /> };
export const ScreenApplySoon: Story = { render: () => <ApplySoon /> };
