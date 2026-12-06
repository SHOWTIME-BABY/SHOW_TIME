"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, FileUpIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import type { PastGigsCopy } from "@/i18n/app/past-gigs";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/showtime/avatar";
import { CityField, type CityValue } from "@/components/showtime/city-field";
import { ChoiceChips, type ChipOption } from "@/components/showtime/choice-chips";
import { Field, fieldIds } from "@/components/showtime/field";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { StepProgress } from "@/components/showtime/step-progress";
import { MemberEditor, type Member } from "./member-editor";
import { MusicLinksEditor, playableLinks, type MusicProvider } from "./music-links-editor";

export type OnboardingResult = {
  name: string;
  band: boolean;
  /** artist_members, each with their own needs (decision 28 Nov 2026). */
  members: Member[];
  city: string;
  /** Set when the town was picked from the suggestions (artist_profiles.home_lat / home_lng). */
  cityPosition?: { lat: number; lng: number };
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
  /** Saves the profile (artist_profiles, artist_genres, backline requirements, rider upload). When it
   * returns a promise, the button says "Saving…" until it settles, and a rejection keeps the act on
   * the last step with an error, so they can try again. */
  onFinish: (result: OnboardingResult) => void | Promise<void>;
  initialStep?: number;
  /**
   * The optional past gigs step (decision 6 Dec 2026), after the profile is saved (a gig belongs to
   * a saved act) and before the end screen. `editor` is the PastGigsEditor; Skip goes straight on.
   * Left out, onboarding ends as before.
   */
  pastGigs?: { copy: PastGigsCopy["onboarding"]; editor: React.ReactNode };
};

const TOTAL = 5;
/** After Finish: the optional past gigs screen, then the end screen. */
const PAST_GIGS = TOTAL;
const DONE = TOTAL + 1;

/** plural with its own wording for zero ("Pick at least 1", "No open Calls…"). */
const counted = (forms: { none: string; one: string; other: string }, n: number, values: Record<string, string | number> = {}) =>
  n === 0 ? plural({ one: forms.none, other: forms.none }, 0, values) : plural(forms, n, values);
const RIDER_MAX = 20 * 1024 * 1024;

// The artist's onboarding (Wonder: Onboarding Artist Act / City / Genres / Music / Stage / Done;
// decision 23 Nov 2026; benchmark artists.md §1: Spotify's one question per screen with a big
// headline and one button, Behance's button that says why it's disabled). Phone first. Ends on the
// open Calls that match, so the first thing an act sees is somewhere to play.
export function ArtistOnboarding({ copy: t, lang, genres, equipment, defaults = {}, calls, hrefs, onFinish, initialStep = 0, pastGigs }: ArtistOnboardingProps) {
  const [step, setStep] = useState(initialStep);
  const [tried, setTried] = useState(false);
  const [name, setName] = useState(defaults.name ?? "");
  const [band, setBand] = useState(defaults.band ?? true);
  const [members, setMembers] = useState<Member[]>(() => [{ id: "member-1", name: "", instruments: [], needs: [] }]);
  const [place, setPlace] = useState<CityValue>({ name: defaults.city ?? "" });
  const city = place.name;
  const [picked, setPicked] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>([""]);
  const [needs, setNeeds] = useState<string[]>([]);
  const [allGear, setAllGear] = useState(false);
  const [rider, setRider] = useState<File | undefined>();
  const [riderError, setRiderError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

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

  async function finish() {
    if (saving) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      await onFinish({ name: name.trim(), band, members: members.map((m) => ({ ...m, name: m.name.trim() })), city: city.trim(), cityPosition: place.lat !== undefined && place.lng !== undefined ? { lat: place.lat, lng: place.lng } : undefined, genres: picked, music: playableLinks(links), bandNeeds: needs.filter((n) => !members.some((m) => m.needs.includes(n))), rider });
      setStep(pastGigs ? PAST_GIGS : DONE);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function chooseBand(isBand: boolean) {
    setBand(isBand);
    // Solo: one member, the first one.
    if (!isBand) setMembers((list) => list.slice(0, 1));
  }

  if (step === PAST_GIGS && pastGigs) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-inset-md pt-xl pb-inset-md">
        <h1 className="text-title-lg font-title">{pastGigs.copy.title}</h1>
        <p className="mt-sm text-body text-muted-foreground">{pastGigs.copy.intro}</p>
        <div className="mt-md">{pastGigs.editor}</div>
        <div className="sticky bottom-0 mt-auto flex flex-col gap-1 bg-background pt-xl pb-1">
          <Button size="lg" onClick={() => setStep(DONE)}>
            {pastGigs.copy.next}
          </Button>
          <Button variant="ghost" onClick={() => setStep(DONE)}>
            {pastGigs.copy.skip}
          </Button>
        </div>
      </div>
    );
  }

  if (step >= TOTAL) {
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

  // What members already need shows ticked, with how many when it's more than one ("Guitar combo
  // amp (2)" for two guitarists), and is changed on the member, not here (review 3 Dec 2026).
  const memberCount = new Map<string, number>();
  for (const m of members) for (const n of m.needs) memberCount.set(n, (memberCount.get(n) ?? 0) + 1);
  const fromMembers = equipment.filter((e) => memberCount.has(e.value));
  const shownGear = [...fromMembers, ...(allGear ? equipment : equipment.slice(0, 10)).filter((e) => !memberCount.has(e.value))].map((e) => {
    const n = memberCount.get(e.value);
    return n ? { ...e, label: n > 1 ? `${e.label} (${n})` : e.label, disabled: true } : e;
  });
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
              <MemberEditor copy={t} members={members} bandNeeds={needs} equipment={equipment} showBand={false} maxMembers={band ? undefined : 1} headingAs="h2" actName={name} onChange={({ members: next }) => setMembers(next)} />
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
              <CityField id="act-city" value={place} onChange={setPlace} listLabel={t.city.towns} invalid={tried && !!errors[1]} describedBy={fieldIds("act-city").message} />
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
            {fromMembers.length ? <span className="text-caption text-muted-foreground">{t.stage.fromMembers}</span> : null}
            <ChoiceChips
              type="multiple"
              aria-label={t.members.band}
              value={[...needs.filter((n) => !memberCount.has(n)), ...memberCount.keys()]}
              onValueChange={(next) => setNeeds(next.filter((n) => !memberCount.has(n)))}
              options={shownGear}
            />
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
        {saveFailed && step === TOTAL - 1 ? <Notice tone="warning" role="alert">{t.stage.saveFailed}</Notice> : null}
        <Button size="lg" onClick={next} disabled={(step === 2 && picked.length === 0) || saving}>
          {step === 2 ? counted(t.genres.next, picked.length) : step === TOTAL - 1 ? (saving ? t.stage.saving : t.stage.finish) : t.next}
        </Button>
        {step === 3 ? (
          <Button variant="ghost" onClick={() => setStep(4)}>
            {t.music.later}
          </Button>
        ) : step === 4 ? (
          <Button variant="ghost" onClick={finish} disabled={saving}>
            {t.stage.skip}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
