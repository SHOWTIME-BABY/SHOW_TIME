"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeftIcon, EyeIcon, FileUpIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import type { ArtistProfileEditorCopy } from "@/i18n/app/artist-profile-editor";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { plural } from "@/i18n/app/venue-app";
import { audienceSizes, type AudienceCopy, type AudienceSize } from "@/i18n/app/audience";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ChoiceChips, type ChipOption } from "@/components/showtime/choice-chips";
import { CityField } from "@/components/showtime/city-field";
import { CountedTextarea, Field, fieldIds } from "@/components/showtime/field";
import { GenreSelect } from "@/components/showtime/genre-select";
import { SectionHeading } from "@/components/showtime/section-heading";
import { ProfileCompletion } from "@/components/showtime/profile-completion";
import { SectionNav, sectionSummary, type SectionNavItem } from "@/components/showtime/section-nav";
import { MemberEditor, type Member } from "@/components/artist-onboarding/member-editor";
import { MusicLinksEditor, playableLinks } from "@/components/artist-onboarding/music-links-editor";
import { PhotoEditor, type EditablePhoto } from "@/components/venue-onboarding/photos-step";
import { LinksEditor, type SaveState } from "@/components/venue-profile/venue-profile-editor";
import { SaveActions } from "@/components/showtime/save-actions";
import { UnsavedChangesDialog } from "@/components/showtime/unsaved-changes-dialog";
import { useSectionSave, type SaveMode, type SaveSections } from "@/components/showtime/section-save";
import type { ProfileSaveCopy } from "@/i18n/app/profile-save";

export type ArtistProfileValues = {
  name: string;
  city: string;
  /** The picked town's position (home_lat / home_lng), for "Calls near you"; none when typed freely. */
  cityPosition?: { lat: number; lng: number };
  bio: string;
  /** usual_audience (2 Dec 2026): the audience the act usually brings. */
  usualAudience?: AudienceSize;
  photos: EditablePhoto[];
  /** artist_members with their own needs (decision 28 Nov 2026). */
  members: Member[];
  genres: string[];
  /** Music and video links as typed; saved split into music_embeds and video_links. */
  links: string[];
  /** The whole band's needs (no member), slugs. */
  needs: string[];
  riderName?: string;
  /** A rider picked in this editor, to upload (riders/<artist id>/rider.pdf). */
  riderFile?: File;
  socials: { platform: string; url: string }[];
};

type Section = "basics" | "photos" | "lineup" | "genres" | "music" | "gigs" | "stage" | "links";
/** What each section saves (past gigs save on their own, in PastGigsEditor). */
const sectionFields: Record<Section, (keyof ArtistProfileValues)[]> = {
  basics: ["name", "city", "cityPosition", "bio", "usualAudience"],
  photos: ["photos"],
  lineup: ["members"],
  genres: ["genres"],
  music: ["links"],
  gigs: [],
  stage: ["needs", "riderName", "riderFile"],
  links: ["socials"],
};
const RIDER_MAX = 20 * 1024 * 1024;

type ArtistProfileEditorProps = {
  copy: ArtistProfileEditorCopy;
  /** Onboarding's copy, for the fields the act first met there. */
  onboarding: ArtistOnboardingCopy;
  /** The venue onboarding's photo wording (grid labels, formats, errors) for PhotoEditor. */
  photoCopy: VenueOnboardingCopy;
  /** audienceCopy(lang), for the usual audience field. */
  audienceCopy: AudienceCopy;
  genres: ChipOption[];
  popularGenres: string[];
  /** The genre picker's wording (venueAppCopy(lang).postCall.genres). */
  genreCopy: { placeholder: string; popular: string; noMatch: string; remove: string };
  equipment: ChipOption[];
  profile: ArtistProfileValues;
  hrefs: { profile: string };
  onChange?: (profile: ArtistProfileValues) => void;
  /** Where the autosave is, when a real save sits behind onChange. Without it, every change reads as saved. */
  saveState?: SaveState;
  /**
   * section (default, decision 7 Dec 2026): Save / Cancel per section. bar: one save bar (review
   * round 2026-12-07 round 1, option B, not chosen). auto: every change to onChange (until 7 Dec 2026).
   */
  saveMode?: SaveMode;
  /** The save wording; default copy.save. */
  saveCopy?: ProfileSaveCopy;
  /** With saveMode section or bar: saves the changed sections; throw to show it failed. */
  onSave?: SaveSections<ArtistProfileValues, Section>;
  /** Where past gigs are edited: in Basics (as built), or a section of their own (review round 2026-12-06 round 1, option B). */
  pastGigsIn?: "basics" | "section";
  /** The past gigs list (PastGigsEditor), saved on its own rather than with the autosave. */
  pastGigs?: React.ReactNode;
  /** How many past gigs the act has, for the section's tick and summary. */
  pastGigCount?: number;
  initialSection?: Section;
};

// The act's profile editor, after onboarding (no Wonder screen yet: built on the venue editor's
// pattern, Wonder: Venue Desktop Profile Edit). Same sections as onboarding asked, in any order,
// each ticked when complete, with a completeness card that says what to add next. Genres use
// react-select here (roadmap: tiles in onboarding, react-select for editing later).
export function ArtistProfileEditor({ copy: t, onboarding: o, photoCopy, genres, popularGenres, genreCopy, equipment, hrefs, onChange, saveState, saveMode = "section", saveCopy: ownSaveCopy, onSave, pastGigsIn = "basics", pastGigs, pastGigCount = 0, initialSection = "basics", ...props }: ArtistProfileEditorProps) {
  const sections: Section[] = pastGigsIn === "section" ? ["basics", "photos", "lineup", "genres", "music", "gigs", "stage", "links"] : ["basics", "photos", "lineup", "genres", "music", "stage", "links"];
  const manual = saveMode !== "auto";
  const saveCopy = ownSaveCopy ?? t.save;
  const save = useSectionSave<ArtistProfileValues, Section>({ initial: props.profile, fields: sectionFields, onSave, guardLeaving: manual });
  const profile = save.values;
  const [section, setSection] = useState<Section>(initialSection);
  // Phones: the list of sections, then one section on its own screen (review 28 Nov 2026).
  const [phoneSection, setPhoneSection] = useState(initialSection !== "basics");
  const [saved, setSaved] = useState(false);
  const [allGear, setAllGear] = useState(false);
  const [riderError, setRiderError] = useState<string | undefined>();

  function update(patch: Partial<ArtistProfileValues>) {
    save.update(patch);
    if (manual) return;
    setSaved(true);
    onChange?.({ ...profile, ...patch });
  }

  // With a Save button, leaving changes unsaved asks first (switching section only in "section"
  // mode: in "bar" mode the bar stays on screen across sections).
  const openSection = (next: Section) => (saveMode === "section" ? save.guard([section], () => setSection(next)) : setSection(next));
  const backToList = () => (saveMode === "section" ? save.guard([section], () => setPhoneSection(false)) : setPhoneSection(false));
  const s = saveCopy;
  const status = !manual || !s
    ? saveState === "saving" ? t.saving : saveState === "failed" ? t.saveFailed : saved ? t.savedJustNow : t.saved
    : save.state === "saving" ? s.saving : save.state === "failed" ? s.failed : save.dirty.length ? s.unsaved : save.state === "saved" ? s.savedJustNow : s.saved;
  const failed = manual ? save.state === "failed" : saveState === "failed";

  const people = profile.members.length;
  const playable = playableLinks(profile.links);
  const done: Record<Section, boolean> = {
    basics: !!(profile.name.trim() && profile.city.trim() && profile.bio.trim()),
    photos: profile.photos.length > 0,
    lineup: profile.members.length > 0 && profile.members.every((m) => m.name.trim() && m.instruments.length),
    genres: profile.genres.length > 0,
    music: playable.length > 0,
    // Optional (Mía, 7 Dec 2026): ticked once there's a gig, under review included, or when it's all
    // that's missing; never counted in the percentage.
    gigs: pastGigCount > 0,
    stage: profile.needs.length > 0 || profile.members.some((m) => m.needs.length) || !!profile.riderName,
    links: profile.socials.length > 0,
  };
  const summaries: Record<Section, string> = {
    basics: sectionSummary(
      [profile.name.trim(), profile.city.trim()],
      (["name", "city", "bio"] as const).filter((f) => !profile[f].trim()).map((f) => t.sections.basics.items[f]),
      t.sections.basics,
    ),
    photos: profile.photos.length ? plural(t.summaries.photos, profile.photos.length) : t.sections.photos.empty,
    lineup: profile.members.length ? plural(t.summaries.people, people) : t.sections.lineup.empty,
    genres: profile.genres.length ? genres.filter((g) => profile.genres.includes(g.value)).map((g) => g.label).slice(0, 3).join(", ") : t.sections.genres.empty,
    music: playable.length ? plural(t.summaries.music, playable.length) : t.sections.music.empty,
    gigs: pastGigCount ? plural(t.pastGigs.summary, pastGigCount) : t.pastGigs.section.empty,
    stage: [profile.needs.length ? plural(t.summaries.needs, profile.needs.length) : null, profile.riderName ? t.summaries.rider : null].filter(Boolean).join(" · ") || t.sections.stage.empty,
    links: profile.socials.length ? plural(t.summaries.links, profile.socials.length) : t.sections.links.empty,
  };
  const sectionTitle = (s: Section) => (s === "gigs" ? t.pastGigs.section.title : t.sections[s].title);
  // Past gigs are optional: they don't count in the percentage or the next hint.
  const counted = sections.filter((s) => s !== "gigs");
  const percent = Math.round((counted.filter((s) => done[s]).length / counted.length) * 100);
  const nextMissing = counted.find((s) => !done[s]);
  if (!nextMissing) done.gigs = true;
  const items: SectionNavItem[] = sections.map((s) => ({ value: s, title: sectionTitle(s), summary: summaries[s], done: done[s], unsaved: manual && save.isDirty(s) }));
  const shownGear = allGear ? equipment : equipment.slice(0, 10);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-lg px-inset-md py-inset-md md:px-inset-lg md:py-xl">
      <header className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-sm font-title">{t.title}</h1>
          <p role="status" className={cn("flex items-center gap-xs text-label text-muted-foreground", failed && "text-error")}>
            {manual && save.dirty.length && !failed ? <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" /> : null}
            {status}
          </p>
        </div>
        <Button asChild variant="outline">
          {/* Leaving with unsaved changes asks first: useSectionSave guards every link. */}
          <Link href={hrefs.profile}>
            <EyeIcon aria-hidden />
            {t.viewProfile}
          </Link>
        </Button>
      </header>

      <TabsPrimitive.Root value={section} onValueChange={(v) => openSection(v as Section)} orientation="vertical" activationMode="manual" className="grid items-start gap-lg md:grid-cols-[16rem_minmax(0,1fr)]">
        <div className={cn("flex flex-col gap-md", phoneSection && "max-md:hidden")} onClick={(e) => (e.target as HTMLElement).closest("[role=tab]") && setPhoneSection(true)}>
          <SectionNav items={items} aria-label={t.sectionsLabel} doneLabel={t.doneLabel} unsavedLabel={s?.unsavedLabel} />
          <ProfileCompletion
            percent={percent}
            label={t.complete.replace("{n}", String(percent))}
            hint={nextMissing ? t.nextHints[nextMissing as Exclude<Section, "gigs">] : t.nextHints.done}
          />
        </div>

        <div className={cn("flex flex-col gap-sm", !phoneSection && "max-md:hidden")}>
          <Button variant="ghost" className="w-fit px-0 md:hidden" onClick={backToList}>
            <ChevronLeftIcon aria-hidden />
            {t.title}
          </Button>
        <div className="rounded-card border bg-card p-inset-md md:p-inset-lg">
          <TabsPrimitive.Content value="basics" className="flex flex-col gap-md outline-none">
            <SectionHeading>{t.sections.basics.title}</SectionHeading>
            <Field label={o.act.name} htmlFor="artist-name" error={profile.name.trim() ? undefined : o.act.nameRequired}>
              <Input id="artist-name" maxLength={120} value={profile.name} onChange={(e) => update({ name: e.target.value })} aria-invalid={!profile.name.trim()} aria-describedby={fieldIds("artist-name").message} />
            </Field>
            {/* Towns suggested as you type, as in onboarding (decision 3 Dec 2026, review round 1). */}
            <Field label={o.city.label} htmlFor="artist-city">
              <CityField
                id="artist-city"
                value={{ name: profile.city, lat: profile.cityPosition?.lat, lng: profile.cityPosition?.lng }}
                onChange={(next) => update({ city: next.name.slice(0, 120), cityPosition: next.lat !== undefined && next.lng !== undefined ? { lat: next.lat, lng: next.lng } : undefined })}
                listLabel={o.city.towns}
              />
            </Field>
            <Field label={t.bio} htmlFor="artist-bio">
              <CountedTextarea id="artist-bio" maxLength={2000} placeholder={t.bioPlaceholder} value={profile.bio} onChange={(e) => update({ bio: e.target.value })} />
            </Field>
            <Field label={props.audienceCopy.profileLabel} group hint={props.audienceCopy.profileHint}>
              <ChoiceChips
                type="single"
                aria-label={props.audienceCopy.profileLabel}
                value={profile.usualAudience ?? ""}
                onValueChange={(value) => update({ usualAudience: (value || undefined) as AudienceSize | undefined })}
                options={audienceSizes.map((value) => ({ value, label: `${props.audienceCopy.range[value]} ${props.audienceCopy.people}` }))}
              />
            </Field>
            {pastGigsIn === "basics" ? pastGigs : null}
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="photos" className="flex flex-col gap-md outline-none">
            <SectionHeading>{t.sections.photos.title}</SectionHeading>
            <p className="text-body text-muted-foreground">{t.photosIntro}</p>
            <PhotoEditor copy={photoCopy} photos={profile.photos} onChange={(photos) => update({ photos })} />
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="lineup" className="flex flex-col gap-md outline-none">
            <SectionHeading aside={plural(t.summaries.people, people)}>{t.sections.lineup.title}</SectionHeading>
            <MemberEditor copy={o} members={profile.members} bandNeeds={profile.needs} equipment={equipment} showBand={false} actName={profile.name} sheetSide="right" onChange={({ members }) => update({ members })} />
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="genres" className="flex flex-col gap-md outline-none">
            <SectionHeading>{t.sections.genres.title}</SectionHeading>
            <p className="text-body text-muted-foreground">{t.genresIntro}</p>
            {/* The search field's name (the section title says it on screen). */}
            <label htmlFor="artist-genres" className="sr-only">
              {t.sections.genres.title}
            </label>
            <GenreSelect
              inputId="artist-genres"
              options={genres}
              popular={popularGenres}
              value={profile.genres}
              onChange={(value) => update({ genres: value.slice(0, 5) })}
              copy={genreCopy}
            />
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="music" className="flex flex-col gap-md outline-none">
            <SectionHeading>{t.sections.music.title}</SectionHeading>
            <p className="text-body text-muted-foreground">{t.musicIntro}</p>
            <MusicLinksEditor copy={o.music} links={profile.links.length ? profile.links : [""]} onChange={(links) => update({ links })} idPrefix="profile-music" />
          </TabsPrimitive.Content>

          {pastGigsIn === "section" ? (
            <TabsPrimitive.Content value="gigs" className="flex flex-col gap-md outline-none">
              <SectionHeading>{t.pastGigs.section.title}</SectionHeading>
              {pastGigs}
            </TabsPrimitive.Content>
          ) : null}

          <TabsPrimitive.Content value="stage" className="flex flex-col gap-md outline-none">
            <SectionHeading>{t.sections.stage.title}</SectionHeading>
            <p className="text-body text-muted-foreground">{o.stage.intro}</p>
            <span className="text-label font-title">{o.members.band}</span>
            <ChoiceChips type="multiple" aria-label={o.members.band} value={profile.needs} onValueChange={(needs) => update({ needs })} options={shownGear} />
            <Button variant="link" className="w-fit px-0 text-muted-foreground" onClick={() => setAllGear(!allGear)} aria-expanded={allGear}>
              {allGear ? o.stage.seeFewer : o.stage.seeAll.replace("{n}", String(equipment.length))}
            </Button>
            <label className="flex cursor-pointer items-start gap-sm rounded-card border border-dashed p-inset-md hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
              <FileUpIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span className="flex flex-col gap-1">
                <span className="text-body font-title">{profile.riderName ? o.stage.riderAdded.replace("{name}", profile.riderName) : o.stage.rider}</span>
                <span className="text-label text-muted-foreground">{o.stage.riderHint}</span>
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.type !== "application/pdf" || file.size > RIDER_MAX) return setRiderError(o.stage.riderBadType);
                  setRiderError(undefined);
                  update({ riderName: file.name, riderFile: file });
                }}
              />
            </label>
            {riderError ? (
              <p role="alert" className="text-caption text-error">
                {riderError}
              </p>
            ) : null}
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="links" className="outline-none">
            <LinksEditor copy={t.links} links={profile.socials} onChange={(socials) => update({ socials })} />
          </TabsPrimitive.Content>

          {saveMode === "section" && s && section !== "gigs" ? (
            <SaveActions copy={s} layout="section" dirty={save.isDirty(section)} saving={save.state === "saving"} onSave={() => save.save([section])} onCancel={() => save.discard([section])} />
          ) : null}
        </div>
        </div>
      </TabsPrimitive.Root>

      {saveMode === "bar" && s ? (
        // Above the artist app's phone tab bar (ArtistAppShell: pb-20 below md).
        <SaveActions copy={s} layout="bar" dirty={save.dirty.length > 0} saving={save.state === "saving"} onSave={() => save.save()} onCancel={() => save.discard()} className="max-md:bottom-20" />
      ) : null}

      {manual && s ? (
        <UnsavedChangesDialog copy={s} {...save.dialog} sections={save.dialog.sections.map(sectionTitle)} failed={save.state === "failed"} />
      ) : null}
    </div>
  );
}
