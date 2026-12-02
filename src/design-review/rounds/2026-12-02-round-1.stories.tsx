import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { AlertTriangleIcon, CheckIcon, DownloadIcon, ExternalLinkIcon, ImageIcon, MegaphoneIcon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/showtime/avatar";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { Field } from "@/components/showtime/field";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { SectionHeading } from "@/components/showtime/section-heading";
import { audienceCopy, audienceMinimums, audienceSizes } from "@/i18n/app/audience";
import { ReviewRound, type Proposal } from "../review-round";

// Round 1 (2 Dec 2026): screens for the venue interviews' follow-ups (docs/research/insights.md,
// decisions in docs/context.md, 2 Dec). The audience fields are built; the comm kit and video
// first are not, and wait for these decisions.

const a = audienceCopy("en");

// ——— 1. Audience fields (built) ———

function AudienceFields() {
  const [usual, setUsual] = useState("30_to_70");
  const [min, setMin] = useState("70_to_150");
  return (
    <div className="flex max-w-120 flex-col gap-lg">
      <Field label={a.profileLabel} group hint={a.profileHint}>
        <ChoiceChips type="single" aria-label={a.profileLabel} value={usual} onValueChange={setUsual} options={audienceSizes.map((v) => ({ value: v, label: `${a.range[v]} ${a.people}` }))} />
      </Field>
      <Field label={`${a.callLabel} (optional)`} group hint={a.callHint}>
        <ChoiceChips type="single" aria-label={a.callLabel} value={min} onValueChange={(v) => setMin(v || "any")} options={[{ value: "any", label: a.any }, ...audienceMinimums.map((v) => ({ value: v, label: `${a.minimum[v]} ${a.people}` }))]} />
      </Field>
    </div>
  );
}

function FitRows() {
  const rows = [
    { ok: true, text: "Usually brings 70–150 people, as you asked (70+)" },
    { ok: false, text: "Usually brings 30–70 people: below your 70+" },
    { ok: false, text: "Hasn't said how many people they bring (you asked 70+)" },
  ];
  return (
    <div className="flex max-w-96 flex-col gap-md">
      <dl className="grid grid-cols-2 gap-2">
        <div className="flex flex-col-reverse gap-0.5 rounded-card bg-card p-3">
          <dt className="text-caption text-muted-foreground">{a.usualAudience}</dt>
          <dd className="text-title-sm font-strong">70–150</dd>
        </div>
        <div className="flex flex-col-reverse gap-0.5 rounded-card bg-card p-3">
          <dt className="text-caption text-muted-foreground">based in</dt>
          <dd className="text-title-sm font-strong">Montreuil</dd>
        </div>
      </dl>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.text} className="flex items-start gap-2.5 text-label">
            {row.ok ? <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-label="Fits" /> : <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Check" />}
            {row.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ——— 2. Comm kit ———

const acts = [
  { name: "Kiko & the Waves", src: "/photos/at-the-mic.jpg", bio: "Instrumental surf rock from Montreuil, loud and short.", photos: 4, links: ["Instagram", "Bandcamp", "YouTube"] },
  { name: "Rue Oberkampf", src: "/photos/red-guitar-purple.jpg", bio: "Post-punk four-piece, Paris 11e.", photos: 2, links: ["Instagram", "Linktree"] },
];

function KitBody({ act }: { act: (typeof acts)[number] }) {
  return (
    <div className="flex flex-col gap-sm">
      <p className="text-body">{act.bio}</p>
      <p className="flex items-center gap-1.5 text-label text-muted-foreground">
        <ImageIcon aria-hidden className="size-3.5" />
        {act.photos} photos · {act.links.join(", ")}
      </p>
    </div>
  );
}

function KitPerAct() {
  const [open, setOpen] = useState(acts[0].name);
  return (
    <div className="flex max-w-120 flex-col gap-sm">
      <SectionHeading as="h3">Running order</SectionHeading>
      <ListCard>
        {acts.map((act) => (
          <ListCardItem key={act.name}>
            <div className="flex w-full flex-col gap-sm">
              <div className="flex items-center gap-sm">
                <Avatar kind="act" name={act.name} src={act.src} />
                <span className="flex-1 text-body font-title">{act.name}</span>
                <Button size="sm" variant={open === act.name ? "secondary" : "outline"} aria-expanded={open === act.name} onClick={() => setOpen(open === act.name ? "" : act.name)}>
                  <MegaphoneIcon aria-hidden />
                  Comm kit
                </Button>
              </div>
              {open === act.name ? (
                <div className="flex flex-col gap-sm rounded-card border p-3">
                  <KitBody act={act} />
                  <Button size="sm" className="w-fit">
                    <DownloadIcon aria-hidden />
                    Download {act.name}&apos;s kit
                  </Button>
                </div>
              ) : null}
            </div>
          </ListCardItem>
        ))}
      </ListCard>
    </div>
  );
}

function KitSection() {
  return (
    <div className="flex max-w-120 flex-col gap-sm">
      <SectionHeading as="h3" icon={MegaphoneIcon} aside="2 of 3 acts">
        Comm kit
      </SectionHeading>
      <p className="text-label text-muted-foreground">Bio, photos and links of every confirmed act, ready for your posts and ticketing page.</p>
      <ListCard>
        {acts.map((act) => (
          <ListCardItem key={act.name}>
            <div className="flex w-full items-start gap-sm">
              <Avatar kind="act" name={act.name} src={act.src} />
              <div className="flex flex-1 flex-col gap-1">
                <span className="text-body font-title">{act.name}</span>
                <KitBody act={act} />
              </div>
              <Button size="icon" variant="ghost" aria-label={`Download ${act.name}'s kit`}>
                <DownloadIcon aria-hidden />
              </Button>
            </div>
          </ListCardItem>
        ))}
      </ListCard>
      <Button className="w-fit">
        <DownloadIcon aria-hidden />
        Download all (zip)
      </Button>
    </div>
  );
}

// ——— 3. Video first in Review applicants ———

function Media({ video }: { video?: boolean }) {
  return (
    <div className="flex max-w-120 flex-col gap-sm">
      <div className="relative aspect-video overflow-hidden rounded-card bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={video ? "/photos/drums-backlit.jpg" : "/photos/at-the-mic.jpg"} alt="" className="size-full object-cover" />
        {video ? (
          <>
            <span aria-hidden className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-background/80">
              <PlayIcon className="size-6" />
            </span>
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-sm bg-background/80 px-2 py-0.5 text-caption">
              YouTube · Live at L’Atelier du Label
              <ExternalLinkIcon aria-hidden className="size-3" />
            </span>
          </>
        ) : null}
        <span className="absolute right-2 bottom-2 rounded-sm bg-background/80 px-2 py-0.5 text-caption">{video ? "1 of 5 · video" : "1 of 4 photos"}</span>
      </div>
      <p className="text-caption text-muted-foreground">{video ? "Videos first, then photos, in the same viewer. Playing opens YouTube or Vimeo in a new tab." : "Photos only; videos are on the profile but not here."}</p>
    </div>
  );
}

const proposals: Proposal[] = [
  {
    id: "audience-fields",
    title: "Usual audience and the Call's minimum (built)",
    problem: "Both venues decide on the audience an act brings (La Dame de Canton: at least ~70). You chose a range on the act and an optional minimum on the Call.",
    proposal:
      "Built: four ranges on the profile (Basics), Any / 30+ / 70+ / 150+ in Post a Call (Lineup section), a “Usual audience” tile and a fit row in Review applicants, and a line on the artist's Call page. Below the minimum warns, never blocks. Check the ranges and wording.",
    refs: ["src/i18n/app/audience.ts", "supabase/migrations/…_audience_and_visitor_pay.sql", "docs/research/insights.md §3"],
    options: [
      { label: "Profile and Post a Call fields", content: <AudienceFields />, highlight: true },
      { label: "Review applicants: tile and fit rows", content: <FitRows />, highlight: true },
    ],
  },
  {
    id: "comm-kit",
    title: "Comm kit on the venue's Gig page",
    problem: "After confirming, both venues send a form to collect bio, photos, a visual and links, which the act's profile already holds.",
    proposal:
      "Option A: a “Comm kit” button on each act in the running order, opening its kit in place. Option B (recommended): one Comm kit section on Overview with every confirmed act and “Download all”, since venues post about the whole night. Admin details for the contract wait until we know what venues ask.",
    refs: ["docs/research/insights.md §5", "src/components/venue-gig/", "Wonder: Venue Desktop Gig Page"],
    options: [
      { label: "A: per act, in the running order", content: <KitPerAct /> },
      { label: "B: one section for the night", content: <KitSection />, highlight: true },
    ],
  },
  {
    id: "video-first",
    title: "Live video first in Review applicants",
    problem: "Le Truskel's first check is a live video on YouTube and how the crowd reacts. Review applicants shows photos only, though profiles have had video links since 25 Nov.",
    proposal: "Show the act's videos first, then the photos, in the same viewer (as planned on 25 Nov). Thumbnails come from YouTube; playing opens the video in a new tab, no player of our own.",
    refs: ["docs/research/insights.md §3", "docs/context.md 2026-11-25", "src/components/applicants/applicant-detail.tsx"],
    before: <Media />,
    after: <Media video />,
  },
];

const meta = {
  title: "Review/2026-12-02 Round 1",
  component: ReviewRound,
  parameters: { layout: "fullscreen" },
  args: {
    id: "2026-12-02-round-1",
    title: "Round 1: after the venue interviews",
    date: "2 Dec 2026",
    intro: "Follow-ups from the Le Truskel and La Dame de Canton interviews. Pay hidden from logged-out visitors is built too (Showtime/AvailabilityCard, “Pay hidden for visitors”).",
    proposals,
  },
} satisfies Meta<typeof ReviewRound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decide: Story = {};
