"use client";

import { useState } from "react";
import { CheckIcon, ChevronLeftIcon, EyeIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import type { Locale } from "@/i18n/config";
import type { VenueProfileCopy } from "@/i18n/app/venue-profile";
import { capacityRanges, format as fill, venueTypes, type CapacityRange, type VenueOnboardingCopy, type VenueType } from "@/i18n/app/venue-onboarding";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { CityField, searchFrenchAddresses } from "@/components/showtime/city-field";
import { ContactRoleField } from "@/components/showtime/contact-role-field";
import { CountedTextarea, Field, fieldIds } from "@/components/showtime/field";
import { EmptyState } from "@/components/showtime/empty-state";
import { EquipmentChecklist, type EquipmentGroup } from "@/components/showtime/equipment-checklist";
import { GearDetailsSheet, summarizeGear, type GearItem, type GearModelOption } from "@/components/showtime/gear-details-sheet";
import { ListCard, ListCardItem } from "@/components/showtime/list-card";
import { Notice } from "@/components/showtime/notice";
import { SectionHeading } from "@/components/showtime/section-heading";
import { ProfileCompletion } from "@/components/showtime/profile-completion";
import { SectionNav, sectionSummary, type SectionNavItem } from "@/components/showtime/section-nav";
import { VenuePreview } from "@/components/showtime/venue-preview";
import { PhotoEditor, PhotoTips, type EditablePhoto } from "@/components/venue-onboarding/photos-step";
import type { VenueContact } from "@/components/post-call/post-call-form";
import { SaveActions } from "@/components/showtime/save-actions";
import { UnsavedChangesDialog } from "@/components/showtime/unsaved-changes-dialog";
import { useSectionSave, type SaveMode, type SaveSections } from "@/components/showtime/section-save";
import type { ProfileSaveCopy } from "@/i18n/app/profile-save";

export type VenueProfileValues = {
  name: string;
  venueType: VenueType | "";
  description: string;
  photos: EditablePhoto[];
  ticked: string[];
  gear: Record<string, GearItem[]>;
  address: string;
  /** The town shown to artists ("Paris 11e"), from the picked address. */
  city: string;
  /** The picked address's town and position (decision 3 Dec 2026, review round 4); none when typed freely. */
  place?: { town: string; lat: number; lng: number };
  /** venue_profiles.capacity_range, picked as chips in onboarding (review round 2026-12-03 round 5). */
  capacityRange: CapacityRange | "";
  /** The exact number, optional (docs/data-model.md: "for a venue that wants to give it later"). */
  capacity: string;
  loadInNotes: string;
  contacts: VenueContact[];
  links: { platform: string; url: string }[];
  /** The venue's usual timings, to suggest each concert's (review round 2026-12-15-2, proposal 6). Times "HH:MM", lengths in minutes. */
  usualTimes?: UsualTimes;
};

export type UsualTimes = { loadIn: string; doors: string; setLength: string; headliner?: string; changeover: string; soundcheck: string; curfew: string };

type Section = "basics" | "photos" | "equipment" | "place" | "night" | "links";
const sections: Section[] = ["basics", "photos", "equipment", "place", "night", "links"];
/** What each section saves. */
const sectionFields: Record<Section, (keyof VenueProfileValues)[]> = {
  basics: ["name", "venueType", "description"],
  photos: ["photos"],
  equipment: ["ticked", "gear"],
  place: ["address", "city", "place", "capacityRange", "capacity"],
  night: ["loadInNotes", "contacts", "usualTimes"],
  links: ["links"],
};

type VenueProfileEditorProps = {
  copy: VenueProfileCopy;
  /** Onboarding's copy, for the fields the venue first filled in there. */
  onboarding: VenueOnboardingCopy;
  lang: Locale;
  groups: EquipmentGroup[];
  models: Record<string, GearModelOption[]>;
  profile: VenueProfileValues;
  /** Gear applicants needed this month that the venue hasn't ticked (Wonder: the amber hint). */
  demand?: { item: string; count: number };
  /** Every change, as it happens (autosave). */
  onChange?: (profile: VenueProfileValues) => void;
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
  onSave?: SaveSections<VenueProfileValues, Section>;
  /** The venue page artists see, when it exists: "See it as an artist" then links to it too. */
  publicHref?: string;
  initialSection?: Section;
  /** « Vos horaires habituels » in « Le soir du concert » (decided 15 Dec 2026; false: the look before). */
  showUsualTimes?: boolean;
};

export type SaveState = "idle" | "saving" | "saved" | "failed";

const PHONE = /^\+?[\d\s.()-]{6,}$/;

// The venue's profile, edited after onboarding (Wonder: Venue Desktop Profile Edit; benchmark
// venues.md §1: a step list on the left, each section saving on its own). Sections in any order,
// each ticked when complete, a completeness card that says what to add next, and "See it as an
// artist". Fields reuse the onboarding pieces; "On the night" holds the load-in note and the
// contacts a Call can attach (decision 25 Nov 2026).
export function VenueProfileEditor({ copy: t, onboarding: o, groups, models, demand, onChange, saveState, saveMode = "section", saveCopy: ownSaveCopy, onSave, publicHref, initialSection = "basics", showUsualTimes = true, ...props }: VenueProfileEditorProps) {
  const manual = saveMode !== "auto";
  const saveCopy = ownSaveCopy ?? t.save;
  const save = useSectionSave<VenueProfileValues, Section>({ initial: props.profile, fields: sectionFields, onSave, guardLeaving: manual });
  const profile = save.values;
  const [section, setSection] = useState<Section>(initialSection);
  // Phones: the list of sections, then one section on its own screen (review 28 Nov 2026).
  const [phoneSection, setPhoneSection] = useState(initialSection !== "basics");
  const [saved, setSaved] = useState(false);
  const [asArtist, setAsArtist] = useState(false);

  function update(patch: Partial<VenueProfileValues>) {
    save.update(patch);
    if (manual) return;
    setSaved(true);
    onChange?.({ ...profile, ...patch });
  }

  // With a Save button, leaving changes unsaved asks first (switching section only in "section"
  // mode: in "bar" mode the bar stays on screen across sections).
  const openSection = (next: Section) => (saveMode === "section" ? save.guard([section], () => setSection(next)) : setSection(next));
  const backToList = () => (saveMode === "section" ? save.guard([section], () => setPhoneSection(false)) : setPhoneSection(false));
  const sc = saveCopy;
  const status = !manual || !sc
    ? saveState === "saving" ? t.saving : saveState === "failed" ? t.saveFailed : saved ? t.savedJustNow : t.saved
    : save.state === "saving" ? sc.saving : save.state === "failed" ? sc.failed : save.dirty.length ? sc.unsaved : save.state === "saved" ? sc.savedJustNow : sc.saved;
  const failed = manual ? save.state === "failed" : saveState === "failed";

  const done: Record<Section, boolean> = {
    basics: !!(profile.name.trim() && profile.venueType && profile.description.trim()),
    photos: profile.photos.length >= 3,
    equipment: profile.ticked.length > 0,
    place: !!(profile.address.trim() && (profile.capacityRange || profile.capacity)),
    night: !!(profile.loadInNotes.trim() || profile.contacts.length),
    links: profile.links.length > 0,
  };
  const summaries: Record<Section, string> = {
    basics: sectionSummary(
      [profile.name.trim(), profile.venueType ? o.venueTypes[profile.venueType] : null],
      [!profile.name.trim() && t.sections.basics.items.name, !profile.venueType && t.sections.basics.items.venueType, !profile.description.trim() && t.sections.basics.items.description].filter(Boolean) as string[],
      t.sections.basics,
    ),
    photos: profile.photos.length ? plural(t.summaries.photos, profile.photos.length) : t.sections.photos.empty,
    equipment: profile.ticked.length ? plural(t.summaries.equipment, profile.ticked.length) : t.sections.equipment.empty,
    place: [capacityLabel(profile, o), profile.city || null].filter(Boolean).join(" · ") || t.sections.place.empty,
    night: [profile.loadInNotes.trim() ? t.summaries.loadIn : null, profile.contacts.length ? plural(t.summaries.contacts, profile.contacts.length) : null].filter(Boolean).join(" · ") || t.sections.night.empty,
    links: profile.links.length ? plural(t.summaries.links, profile.links.length) : t.sections.links.empty,
  };
  const items: SectionNavItem[] = sections.map((s) => ({ value: s, title: t.sections[s].title, summary: summaries[s], done: done[s], unsaved: manual && save.isDirty(s) }));
  const percent = Math.round((sections.filter((s) => done[s]).length / sections.length) * 100);
  const nextMissing = sections.find((s) => !done[s]);
  const onStage = groups.flatMap((g) => g.items.filter((i) => profile.ticked.includes(i.id)).map((i) => i.label));

  return (
    <div className="flex w-full flex-col gap-lg px-inset-md py-inset-md lg:px-inset-lg lg:py-lg">
      <header className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-1">
          <h1 className="text-display-sm font-title">{t.title}</h1>
          <p role="status" className={cn("flex items-center gap-xs text-label text-muted-foreground", failed && "text-error")}>
            {manual && save.dirty.length && !failed ? <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" /> : null}
            {status}
          </p>
        </div>
        <Button variant="outline" onClick={() => setAsArtist(!asArtist)} aria-pressed={asArtist}>
          <EyeIcon aria-hidden />
          {asArtist ? t.backToEditing : t.seeAsArtist}
        </Button>
      </header>

      {asArtist ? (
        <div className="flex max-w-2xl flex-col gap-md">
          <Notice
            tone="info"
            action={
              publicHref ? (
                <Button asChild size="sm" variant="outline">
                  <a href={publicHref}>{t.openVenuePage}</a>
                </Button>
              ) : undefined
            }
          >
            {t.asArtist}
          </Notice>
          <VenuePreview
            venue={{
              name: profile.name,
              details: [o.venueTypes[profile.venueType as VenueType] ?? null, profile.city || null, capacityLabel(profile, o)].filter(Boolean).join(" · "),
              description: profile.description,
              coverSrc: profile.photos[0]?.src,
              onStage,
            }}
            copy={{ label: o.review.preview, onStage: o.review.onStage, more: o.review.more, noPhoto: o.review.noPhoto }}
          />
        </div>
      ) : (
        <TabsPrimitive.Root value={section} onValueChange={(v) => openSection(v as Section)} orientation="vertical" activationMode="manual" className="grid items-start gap-lg lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className={cn("flex flex-col gap-md", phoneSection && "max-lg:hidden")} onClick={(e) => (e.target as HTMLElement).closest("[role=tab]") && setPhoneSection(true)}>
            <SectionNav items={items} aria-label={t.sectionsLabel} doneLabel={t.doneLabel} unsavedLabel={sc?.unsavedLabel} />
            <ProfileCompletion percent={percent} label={fill(t.complete, { n: percent })} hint={nextMissing ? t.nextHints[nextMissing] : t.nextHints.done} />
          </div>

          <div className={cn("flex flex-col gap-sm", !phoneSection && "max-lg:hidden")}>
            <Button variant="ghost" className="w-fit px-0 lg:hidden" onClick={backToList}>
              <ChevronLeftIcon aria-hidden />
              {t.title}
            </Button>
          <div className="rounded-card border bg-card p-inset-md lg:p-inset-lg">
            <TabsPrimitive.Content value="basics" className="flex flex-col gap-md outline-none">
              <SectionHeading>{t.sections.basics.title}</SectionHeading>
              <Field label={o.basics.name} htmlFor="profile-name" error={profile.name.trim() ? undefined : o.basics.nameRequired}>
                <Input id="profile-name" maxLength={120} value={profile.name} onChange={(e) => update({ name: e.target.value })} aria-invalid={!profile.name.trim()} aria-describedby={fieldIds("profile-name").message} />
              </Field>
              <Field label={o.basics.type} group>
                <ChoiceChips type="single" options={venueTypes.map((value) => ({ value, label: o.venueTypes[value] }))} value={profile.venueType} onValueChange={(v) => update({ venueType: v as VenueType | "" })} />
              </Field>
              <Field label={o.basics.description} htmlFor="profile-description">
                <CountedTextarea id="profile-description" maxLength={2000} placeholder={o.basics.descriptionPlaceholder} value={profile.description} onChange={(e) => update({ description: e.target.value })} />
              </Field>
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="photos" className="flex flex-col gap-md outline-none">
              <SectionHeading>{t.sections.photos.title}</SectionHeading>
              <p className="text-body text-muted-foreground">{o.photos.intro}</p>
              <div className="grid items-start gap-lg xl:grid-cols-[minmax(0,1fr)_16rem]">
                <PhotoEditor copy={o} photos={profile.photos} onChange={(photos) => update({ photos })} />
                <PhotoTips copy={o} />
              </div>
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="equipment" className="outline-none">
              <EquipmentEditor copy={t} onboarding={o} groups={groups} models={models} ticked={profile.ticked} gear={profile.gear} demand={demand} onChange={(patch) => update(patch)} />
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="place" className="flex flex-col gap-md outline-none">
              <SectionHeading>{t.sections.place.title}</SectionHeading>
              {/* The address as onboarding asks it: suggested as you type, the town found from it (review round 2026-12-03 round 4). */}
              <div className="flex flex-col gap-sm">
                <Field label={o.basics.address} htmlFor="profile-address">
                  <CityField
                    id="profile-address"
                    value={{ name: profile.address, lat: profile.place?.lat, lng: profile.place?.lng, town: profile.place?.town }}
                    onChange={(next) => {
                      const place = next.lat !== undefined && next.lng !== undefined ? { town: next.town ?? "", lat: next.lat, lng: next.lng } : undefined;
                      update({ address: next.name.slice(0, 300), place, city: place?.town ?? "" });
                    }}
                    search={searchFrenchAddresses}
                    listLabel={o.basics.addresses}
                  />
                </Field>
                {profile.place?.town ? (
                  <p className="flex items-center gap-xs text-caption text-muted-foreground">
                    <CheckIcon aria-hidden className="size-4 shrink-0 text-primary" />
                    {fill(o.basics.addressPlaced, { town: profile.place.town })}
                  </p>
                ) : null}
              </div>
              {/* Capacity as onboarding's chips (review round 2026-12-03 round 5), the exact number optional beside them. */}
              <Field label={o.basics.capacity} group hint={o.basics.capacityHint}>
                <ChoiceChips
                  type="single"
                  aria-label={o.basics.capacity}
                  options={capacityRanges.map((value) => ({ value, label: o.capacityRanges[value] }))}
                  value={profile.capacityRange}
                  onValueChange={(value) => update({ capacityRange: value as CapacityRange | "" })}
                />
              </Field>
              <Field label={t.exactCapacity} htmlFor="profile-capacity" hint={t.exactCapacityHint} className="sm:max-w-[14rem]">
                <Input id="profile-capacity" inputMode="numeric" maxLength={6} value={profile.capacity} onChange={(e) => update({ capacity: e.target.value.replace(/\D/g, "") })} aria-describedby={fieldIds("profile-capacity").message} />
              </Field>
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="night" className="outline-none">
              <NightEditor copy={t} loadInNotes={profile.loadInNotes} contacts={profile.contacts} usualTimes={showUsualTimes ? (profile.usualTimes ?? emptyUsual) : undefined} onChange={(patch) => update(patch)} />
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="links" className="outline-none">
              <LinksEditor copy={t.links} links={profile.links} onChange={(links) => update({ links })} />
            </TabsPrimitive.Content>

            {saveMode === "section" && sc ? (
              <SaveActions copy={sc} layout="section" dirty={save.isDirty(section)} saving={save.state === "saving"} onSave={() => save.save([section])} onCancel={() => save.discard([section])} />
            ) : null}
          </div>
          </div>
        </TabsPrimitive.Root>
      )}

      {saveMode === "bar" && sc ? (
        // Above the venue app's phone tab bar (VenueAppShell: h-16 below lg).
        <SaveActions copy={sc} layout="bar" dirty={save.dirty.length > 0} saving={save.state === "saving"} onSave={() => save.save()} onCancel={() => save.discard()} className="max-lg:bottom-16" />
      ) : null}

      {manual && sc ? (
        <UnsavedChangesDialog copy={sc} {...save.dialog} sections={save.dialog.sections.map((s) => t.sections[s as Section].title)} failed={save.state === "failed"} />
      ) : null}
    </div>
  );
}

/** "250 capacity" when the venue gave the number, else its range ("100–200 capacity"). */
function capacityLabel(profile: VenueProfileValues, o: VenueOnboardingCopy) {
  if (profile.capacity) return fill(o.review.capacity, { n: profile.capacity });
  if (profile.capacityRange) return fill(o.review.capacityRange, { range: o.capacityRangesShort[profile.capacityRange] });
  return null;
}

function EquipmentEditor({
  copy: t,
  onboarding: o,
  groups,
  models,
  ticked,
  gear,
  demand,
  onChange,
}: {
  copy: VenueProfileCopy;
  onboarding: VenueOnboardingCopy;
  groups: EquipmentGroup[];
  models: Record<string, GearModelOption[]>;
  ticked: string[];
  gear: Record<string, GearItem[]>;
  demand?: { item: string; count: number };
  onChange: (patch: Partial<VenueProfileValues>) => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  const editingGroup = groups.find((g) => g.items.some((i) => i.id === editing));
  const editingItem = editingGroup?.items.find((i) => i.id === editing);
  const demandItem = demand ? groups.flatMap((g) => g.items).find((i) => i.id === demand.item) : undefined;

  function changeTicked(next: string[]) {
    // Unticking an item drops its details, as the database does (venue_gear cascades).
    onChange({ ticked: next, gear: Object.fromEntries(Object.entries(gear).filter(([id]) => next.includes(id))) });
  }

  return (
    <div className="flex flex-col gap-md">
      <SectionHeading trailing={<span className="text-label text-muted-foreground">{fill(o.stage.count, { n: ticked.length, total })}</span>}>{o.stage.title}</SectionHeading>
      <p className="text-body text-muted-foreground">{o.stage.intro}</p>
      {demand && demandItem && !ticked.includes(demandItem.id) ? (
        <Notice
          tone="warning"
          icon={false}
          action={
            <Button size="sm" variant="outline" onClick={() => changeTicked([...ticked, demandItem.id])}>
              {fill(t.tickIt, { item: demandItem.label })}
            </Button>
          }
        >
          {fill(t.demand, { n: demand.count, item: demandItem.label.toLowerCase() })}
        </Notice>
      ) : null}
      <EquipmentChecklist
        groups={groups}
        value={ticked}
        onChange={changeTicked}
        onEditDetails={setEditing}
        detailSummaries={Object.fromEntries(Object.entries(gear).map(([id, items]) => [id, summarizeGear(items)]))}
        addDetailsLabel={o.stage.addModel}
      />
      {editingGroup && editingItem ? (
        <GearDetailsSheet
          open
          onOpenChange={(open) => !open && setEditing(null)}
          item={{ id: editingItem.id, label: editingItem.label, categoryLabel: editingGroup.label }}
          models={models[editingItem.id] ?? []}
          value={gear[editingItem.id] ?? []}
          onChange={(items) => onChange({ gear: { ...gear, [editingItem.id]: items } })}
          copy={o.stage.gear}
        />
      ) : null}
    </div>
  );
}

const emptyUsual: UsualTimes = { loadIn: "", doors: "", setLength: "", changeover: "", soundcheck: "", curfew: "" };

function NightEditor({ copy: t, loadInNotes, contacts, usualTimes, onChange }: { copy: VenueProfileCopy; loadInNotes: string; contacts: VenueContact[]; usualTimes?: UsualTimes; onChange: (patch: Partial<VenueProfileValues>) => void }) {
  const n = t.night;
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", role: "", phone: "" });
  const [tried, setTried] = useState(false);
  const errors = { name: draft.name.trim() ? undefined : n.nameRequired, phone: PHONE.test(draft.phone.trim()) ? undefined : n.phoneRequired };

  function save() {
    setTried(true);
    if (errors.name || errors.phone) return;
    onChange({ contacts: [...contacts, { id: crypto.randomUUID(), name: draft.name.trim(), role: draft.role.trim() || undefined, phone: draft.phone.trim() }] });
    setDraft({ name: "", role: "", phone: "" });
    setTried(false);
    setAdding(false);
  }

  return (
    <div className="flex flex-col gap-md">
      <SectionHeading>{n.title}</SectionHeading>
      <p className="text-body text-muted-foreground">{n.intro}</p>
      <Field label={n.loadInNotes} htmlFor="profile-load-in" hint={n.loadInNotesHint}>
        <Input id="profile-load-in" maxLength={300} placeholder={n.loadInNotesPlaceholder} value={loadInNotes} onChange={(e) => onChange({ loadInNotes: e.target.value })} aria-describedby={fieldIds("profile-load-in").message} />
      </Field>

      {usualTimes ? (
        <div className="flex flex-col gap-sm">
          <SectionHeading as="h3">{n.usual}</SectionHeading>
          <p className="text-label text-muted-foreground">{n.usualHint}</p>
          <div className="grid grid-cols-2 gap-md sm:grid-cols-3">
            {(
              [
                ["loadIn", n.usualLoadIn, "time"],
                ["doors", n.usualDoors, "time"],
                ["curfew", n.usualCurfew, "time"],
                ["setLength", n.usualSetLength, "minutes"],
                ["headliner", n.usualHeadliner, "minutes"],
                ["changeover", n.usualChangeover, "minutes"],
                ["soundcheck", n.usualSoundcheck, "minutes"],
              ] as const
            ).map(([key, label, kind]) => (
              <Field key={key} label={label} htmlFor={`usual-${key}`}>
                <Input
                  id={`usual-${key}`}
                  type={kind === "time" ? "time" : "text"}
                  inputMode={kind === "time" ? undefined : "numeric"}
                  maxLength={kind === "time" ? undefined : 3}
                  className="px-3"
                  value={usualTimes[key] ?? ""}
                  onChange={(e) => onChange({ usualTimes: { ...usualTimes, [key]: kind === "time" ? e.target.value : e.target.value.replace(/\D/g, "") } })}
                  aria-describedby={fieldIds(`usual-${key}`).message}
                />
              </Field>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-sm">
        <SectionHeading as="h3">{n.contacts}</SectionHeading>
        <p className="text-label text-muted-foreground">{n.contactsHint}</p>
        {contacts.length ? (
          <ListCard aria-label={n.contacts} className="bg-background">
            {contacts.map((c) => (
              <ListCardItem key={c.id} className="justify-between">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{[c.name, c.role].filter(Boolean).join(" · ")}</span>
                  <span className="text-caption text-muted-foreground tabular-nums">{c.phone}</span>
                </span>
                <Button variant="ghost" size="icon" aria-label={fill(n.remove, { name: c.name })} onClick={() => onChange({ contacts: contacts.filter((x) => x.id !== c.id) })}>
                  <Trash2Icon aria-hidden />
                </Button>
              </ListCardItem>
            ))}
          </ListCard>
        ) : (
          <EmptyState size="inline" className="py-0">
            {n.noContacts}
          </EmptyState>
        )}
        {adding ? (
          <div className="flex flex-col gap-sm rounded-card border p-inset-md">
            <div className="grid gap-md sm:grid-cols-3">
              <Field label={n.name} htmlFor="new-contact-name" error={tried ? errors.name : undefined}>
                <Input id="new-contact-name" autoComplete="off" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-invalid={tried && !!errors.name} aria-describedby={fieldIds("new-contact-name").message} />
              </Field>
              <Field label={n.role} htmlFor="new-contact-role">
                <ContactRoleField id="new-contact-role" copy={n.roles} value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
              </Field>
              <Field label={n.phone} htmlFor="new-contact-phone" error={tried ? errors.phone : undefined}>
                <Input id="new-contact-phone" type="tel" autoComplete="off" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} aria-invalid={tried && !!errors.phone} aria-describedby={fieldIds("new-contact-phone").message} />
              </Field>
            </div>
            <div className="flex justify-end gap-sm">
              <Button variant="ghost" onClick={() => setAdding(false)}>
                {n.cancel}
              </Button>
              <Button onClick={save}>{n.save}</Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="w-fit" onClick={() => setAdding(true)}>
            <PlusIcon aria-hidden />
            {n.add}
          </Button>
        )}
      </div>
    </div>
  );
}

/** Website and social links, add and remove (venue and artist profile editors). */
export function LinksEditor({ copy: l, links, onChange }: { copy: VenueProfileCopy["links"]; links: { platform: string; url: string }[]; onChange: (links: { platform: string; url: string }[]) => void }) {
  const [draft, setDraft] = useState({ platform: "", url: "" });
  const [tried, setTried] = useState(false);
  const urlError = /^https?:\/\/\S+\.\S+/.test(draft.url.trim()) ? undefined : l.urlInvalid;

  function add() {
    setTried(true);
    if (urlError) return;
    const url = draft.url.trim();
    const platform = draft.platform.trim() || new URL(url).hostname.replace(/^www\./, "");
    onChange([...links, { platform, url }]);
    setDraft({ platform: "", url: "" });
    setTried(false);
  }

  return (
    <div className="flex flex-col gap-md">
      <SectionHeading>{l.title}</SectionHeading>
      <p className="text-body text-muted-foreground">{l.intro}</p>
      {links.length ? (
        <ListCard aria-label={l.title} className="bg-background">
          {links.map((link) => (
            <ListCardItem key={link.url} className="justify-between">
              <span className="flex min-w-0 flex-col">
                <span>{link.platform}</span>
                <span className="truncate text-caption text-muted-foreground">{link.url}</span>
              </span>
              <Button variant="ghost" size="icon" aria-label={fill(l.remove, { platform: link.platform })} onClick={() => onChange(links.filter((x) => x.url !== link.url))}>
                <Trash2Icon aria-hidden />
              </Button>
            </ListCardItem>
          ))}
        </ListCard>
      ) : (
        <EmptyState size="inline" className="py-0">
          {l.none}
        </EmptyState>
      )}
      <div className="grid items-start gap-md sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
        <Field label={l.platform} htmlFor="new-link-platform">
          <Input id="new-link-platform" placeholder="Instagram" value={draft.platform} onChange={(e) => setDraft({ ...draft, platform: e.target.value })} />
        </Field>
        <Field label={l.url} htmlFor="new-link-url" error={tried ? urlError : undefined}>
          <Input id="new-link-url" type="url" placeholder="https://" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} aria-invalid={tried && !!urlError} aria-describedby={fieldIds("new-link-url").message} />
        </Field>
        <Button variant="outline" className="sm:mt-7" onClick={add}>
          <PlusIcon aria-hidden />
          {l.add}
        </Button>
      </div>
    </div>
  );
}
