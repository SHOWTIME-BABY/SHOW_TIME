"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, FileUpIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/showtime/avatar";
import { ChoiceChips, type ChipOption } from "@/components/showtime/choice-chips";
import { Field, fieldIds } from "@/components/showtime/field";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { StepProgress } from "@/components/showtime/step-progress";
import { MemberEditor, type Member } from "./member-editor";
import { MusicLinksEditor, playableLinks, type MusicProvider } from "./music-links-editor";

export type OnboardingResult = {
  name: string;
  band: boolean;
  /** artist_members, each with their own needs (decision 28 Nov 2026). */
  members: Member[];
  city: string;
  genres: string[];
  music: { provider: MusicProvider; url: string }[];
  /** The whole band's needs (no member), slugs. */
  bandNeeds: string[];
  rider?: File;
};

export type MatchingCall = { id: string; when: string; venue: string; meta: string; genres: string[]; href: string };

type ArtistOnboardingProps = {
  copy: ArtistOnboardingCopy;
  lang: Locale;
  genres: ChipOption[];
  /** All equipment tags, the most asked-for first; the first 10 show before "See all". */
  equipment: ChipOption[];
  /** From the waitlist signup. */
  defaults?: { name?: string; band?: boolean; city?: string };
  /** Open Calls near the act's city, to show the matches at the end. */
  calls: MatchingCall[];
  hrefs: { calls: string; photo: string };
  /** Saves the profile (artist_profiles, artist_genres, backline requirements, rider upload). */
  onFinish: (result: OnboardingResult) => void;
  initialStep?: number;
};

const TOTAL = 5;

/** plural with its own wording for zero ("Pick at least 1", "No open Calls…"). */
const counted = (forms: { none: string; one: string; other: string }, n: number, values: Record<string, string | number> = {}) =>
  n === 0 ? plural({ one: forms.none, other: forms.none }, 0, values) : plural(forms, n, values);
const RIDER_MAX = 20 * 1024 * 1024;

// The artist's onboarding (Wonder: Onboarding Artist Act / City / Genres / Music / Stage / Done;
// decision 23 Nov 2026; benchmark artists.md §1: Spotify's one question per screen with a big
// headline and one button, Behance's button that says why it's disabled). Phone first. Ends on the
// open Calls that match, so the first thing an act sees is somewhere to play.
export function ArtistOnboarding({ copy: t, lang, genres, equipment, defaults = {}, calls, hrefs, onFinish, initialStep = 0 }: ArtistOnboardingProps) {
  const [step, setStep] = useState(initialStep);
  const [tried, setTried] = useState(false);
  const [name, setName] = useState(defaults.name ?? "");
  const [band, setBand] = useState(defaults.band ?? true);
  const [members, setMembers] = useState<Member[]>(() => [{ id: "member-1", name: "", instruments: [], needs: [] }]);
  const [city, setCity] = useState(defaults.city ?? "");
  const [picked, setPicked] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>([""]);
  const [needs, setNeeds] = useState<string[]>([]);
  const [allGear, setAllGear] = useState(false);
  const [rider, setRider] = useState<File | undefined>();
  const [riderError, setRiderError] = useState<string | undefined>();

  const membersError = members.length && members.every((mb) => mb.name.trim() && mb.instruments.length) ? undefined : t.members.incomplete;
  const nameError = name.trim() ? undefined : t.act.nameRequired;
  const errors: (string | undefined)[] = [nameError ?? membersError, city.trim() ? undefined : t.city.required, undefined, undefined, undefined];

  function next() {
    setTried(true);
    if (errors[step]) {
      document.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
      return;
    }
    setTried(false);
    if (step === TOTAL - 1) finish();
    else setStep(step + 1);
  }

  function finish() {
    onFinish({ name: name.trim(), band, members: members.map((m) => ({ ...m, name: m.name.trim() })), city: city.trim(), genres: picked, music: playableLinks(links), bandNeeds: needs, rider });
    setStep(TOTAL);
  }

  function chooseBand(isBand: boolean) {
    setBand(isBand);
    // Solo: one member, the first one.
    if (!isBand) setMembers((list) => list.slice(0, 1));
  }

  if (step === TOTAL) {
    const wanted = new Set(picked);
    const matches = calls.filter((c) => !wanted.size || c.genres.some((g) => wanted.has(g)));
    const genreNames = genres.filter((g) => wanted.has(g.value)).map((g) => g.label);
    const list = new Intl.ListFormat(lang, { type: "disjunction" }).format(genreNames);
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-inset-md pt-xl pb-inset-md">
        <div className="flex flex-col gap-md">
          <Avatar kind="act" size="xl" name={name} className="size-20 bg-primary text-title-md text-primary-foreground" />
          <h1 className="text-title-lg font-title">{t.done.title.replace("{name}", name.trim())}</h1>
          <p className="text-body text-muted-foreground">{counted(t.done.matches, matches.length, { city: city.trim(), genres: list })}</p>
        </div>
        {matches.length ? (
          <ListCard className="mt-lg">
            {matches.slice(0, 2).map((c) => (
              <ListCardItem key={c.id} href={c.href}>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-caption font-title text-primary">{c.when}</span>
                  <span className="truncate text-body font-title">{c.venue}</span>
                  <span className="truncate text-caption text-muted-foreground">{c.meta}</span>
                </span>
              </ListCardItem>
            ))}
          </ListCard>
        ) : null}
        <div className="mt-md flex items-center gap-md rounded-card border border-dashed p-inset-md">
          <p className="flex-1 text-label">{t.done.photo}</p>
          <Link href={hrefs.photo} className="text-label font-title text-primary hover:underline">
            {t.done.addPhoto}
          </Link>
        </div>
        <div className="mt-auto pt-xl">
          <Button asChild size="lg" className="w-full">
            <Link href={hrefs.calls}>{counted(t.done.see, matches.length)}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const shownGear = allGear ? equipment : equipment.slice(0, 10);
  const header = [t.act.title, t.city.title, t.genres.title, t.music.title, t.stage.title][step];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-inset-md pt-lg pb-inset-md">
      <div className="flex items-start gap-sm">
        {step > 0 ? (
          <Button variant="ghost" size="icon" aria-label={t.back} onClick={() => setStep(step - 1)} className="-ml-2 shrink-0">
            <ChevronLeftIcon aria-hidden />
          </Button>
        ) : null}
        <StepProgress current={step + 1} total={TOTAL} label={t.step.replace("{n}", String(step + 1)).replace("{total}", String(TOTAL))} className="flex-1 pt-3" />
      </div>
      <h1 className="mt-sm text-title-lg font-title">{header}</h1>

      <div className="mt-md flex flex-col gap-md">
        {step === 0 ? (
          <>
            <Field label={t.act.name} htmlFor="act-name" error={tried ? nameError : undefined}>
              <Input id="act-name" maxLength={120} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && !!nameError} aria-describedby={fieldIds("act-name").message} />
            </Field>
            <Field label={t.act.how} group>
              <ChoiceChips type="single" variant="tile" className="grid-cols-2" value={band ? "band" : "solo"} onValueChange={(v) => v && chooseBand(v === "band")} options={[{ value: "band", label: t.act.band }, { value: "solo", label: t.act.solo }]} />
            </Field>
            <div className="flex flex-col gap-sm">
              <p className="text-caption text-muted-foreground">{t.act.lineupHint}</p>
              <MemberEditor copy={t} members={members} bandNeeds={needs} equipment={equipment} showBand={false} maxMembers={band ? undefined : 1} headingAs="h2" onChange={({ members: next }) => setMembers(next)} />
              {tried && membersError ? (
                <p role="alert" className="text-caption text-error">
                  {membersError}
                </p>
              ) : null}
            </div>
          </>
        ) : step === 1 ? (
          <>
            <p className="text-body text-muted-foreground">{t.city.intro}</p>
            <Field label={t.city.label} htmlFor="act-city" error={tried ? errors[1] : undefined} hint={defaults.city ? t.city.fromWaitlist : undefined}>
              <Input id="act-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} aria-invalid={tried && !!errors[1]} aria-describedby={fieldIds("act-city").message} />
            </Field>
          </>
        ) : step === 2 ? (
          <>
            <p className="text-body text-muted-foreground">{t.genres.intro}</p>
            <ChoiceChips type="multiple" variant="tile" max={5} aria-label={t.genres.label} value={picked} onValueChange={setPicked} options={genres} />
          </>
        ) : step === 3 ? (
          <>
            <p className="text-body text-muted-foreground">{t.music.intro}</p>
            <MusicLinksEditor copy={t.music} links={links} onChange={setLinks} />
          </>
        ) : (
          <>
            <p className="text-body text-muted-foreground">{t.stage.intro}</p>
            <span className="text-label font-title">{t.members.band}</span>
            <ChoiceChips type="multiple" aria-label={t.members.band} value={needs} onValueChange={setNeeds} options={shownGear} />
            <Button variant="link" className="w-fit px-0 text-muted-foreground" onClick={() => setAllGear(!allGear)} aria-expanded={allGear}>
              {allGear ? t.stage.seeFewer : t.stage.seeAll.replace("{n}", String(equipment.length))}
            </Button>
            <label className="flex cursor-pointer items-start gap-sm rounded-card border border-dashed p-inset-md hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
              <FileUpIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span className="flex flex-col gap-1">
                <span className="text-body font-title">{rider ? t.stage.riderAdded.replace("{name}", rider.name) : t.stage.rider}</span>
                <span className="text-label text-muted-foreground">{t.stage.riderHint}</span>
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.type !== "application/pdf" || file.size > RIDER_MAX) {
                    setRiderError(t.stage.riderBadType);
                    return;
                  }
                  setRiderError(undefined);
                  setRider(file);
                }}
              />
            </label>
            {riderError ? (
              <p role="alert" className="text-caption text-error">
                {riderError}
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className="sticky bottom-0 mt-auto flex flex-col gap-1 bg-background pt-xl pb-1">
        <Button size="lg" onClick={next} disabled={step === 2 && picked.length === 0}>
          {step === 2 ? counted(t.genres.next, picked.length) : step === TOTAL - 1 ? t.stage.finish : t.next}
        </Button>
        {step === 3 ? (
          <Button variant="ghost" onClick={() => setStep(4)}>
            {t.music.later}
          </Button>
        ) : step === 4 ? (
          <Button variant="ghost" onClick={finish}>
            {t.stage.skip}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
