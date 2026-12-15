"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import Link from "next/link";
import { addDays, format as formatDate, isSameDay, parseISO, subDays } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { EyeIcon, PlusIcon, SpeakerIcon, XIcon } from "lucide-react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AvailabilityCard } from "@/components/showtime/availability-card";
import { ChoiceChips } from "@/components/showtime/choice-chips";
import { audienceCopy, audienceMinimums, type AudienceMinimum } from "@/i18n/app/audience";
import { ContactRoleField } from "@/components/showtime/contact-role-field";
import { Field, fieldIds } from "@/components/showtime/field";
import { GenreSelect, type GenreOption } from "@/components/showtime/genre-select";
import { NumberStepper } from "@/components/showtime/number-stepper";
import { SectionHeading } from "@/components/showtime/section-heading";
import type { Locale } from "@/i18n/config";
import { plural, type PostCallCopy } from "@/i18n/app/venue-app";

type PayType = "fixed_rate" | "door_split" | "other";
type PayTiming = "on_the_night" | "after_the_night";

/** A person the venue keeps on file (venue_contacts). */
export type VenueContact = { id: string; name: string; role?: string; phone: string };
type Deadline = "none" | "week" | "twoWeeks" | "date";

/** One row for `availabilities` (+ its genres), as the form would insert it. */
export type NewCall = {
  date: string;
  title: string | null;
  load_in_time: string | null;
  doors_time: string;
  set_length_minutes: number | null;
  /** With several acts (decision 15 Dec 2026): headliner and openers, or co-plateau. */
  set_format: "roles" | "coplateau" | null;
  /** With set_format "roles": the headliner's set; set_length_minutes is the openers'. */
  headliner_set_length_minutes: number | null;
  pay_type: PayType;
  pay_amount: number | null;
  door_split_artist_percent: number | null;
  pay_timing: PayTiming | null;
  /** A saved contact, a new one to save to venue_contacts first, or none. */
  night_contact: { id: string } | { name: string; role: string | null; phone: string } | null;
  perks: string[];
  desired_artist_count: number;
  /** The audience asked for (decided 2 Dec 2026); warns acts, never refuses. */
  min_audience: AudienceMinimum | null;
  description: string | null;
  applications_close_at: string | null;
  genres: string[];
};

/** A saved Call as the form edits it (one night). */
export type CallFormValues = {
  /** "YYYY-MM-DD". */
  date: string;
  title: string;
  loadIn: string;
  doors: string;
  setLength: string;
  setFormat?: "roles" | "coplateau";
  headlinerLength?: string;
  /** The last day applications are open ("YYYY-MM-DD"), or null for no deadline. */
  closesOn: string | null;
  acts: number;
  genres: string[];
  minAudience: AudienceMinimum | "";
  about: string;
  payType: PayType;
  amount: string;
  split: string;
  payTiming: PayTiming | "";
  /** "2 drink tickets, catering". */
  perks: string;
  /** A saved contact's id, or "none". */
  contact: string;
};

type PostCallFormProps = {
  copy: PostCallCopy;
  lang: Locale;
  /** "YYYY-MM-DD" from the server, so the calendar renders the same on both sides. */
  today: string;
  genres: GenreOption[];
  popularGenres: string[];
  /** Days the venue already has a Call ("YYYY-MM-DD"): an amber dot in the calendar. */
  existingCallDates: string[];
  /** Days to start with ("YYYY-MM-DD"), e.g. the empty day the venue picked on its Calendar. */
  initialDates?: string[];
  /** venue_contacts, for the contact on the night. */
  contacts: VenueContact[];
  /** venue_profiles.load_in_notes, edited here and saved back to the profile. */
  loadInNotes?: string;
  venue: { name: string; coverSrc?: string };
  /** The equipment line from the venue profile ("Drum kit, 4 mics, PA 2 kW…"). */
  backline: string;
  editBacklineHref: string;
  closeHref: string;
  /** Editing a saved Call instead of posting: the form starts from it, picks one night, and Publish becomes Save. */
  initial?: CallFormValues;
  /** Acts already confirmed on the Call being edited: acts wanted can't go below (the database refuses it). */
  minActs?: number;
  /** How acts wanted is picked. Chips 1–4 then "More…" (default; Mía, review round 2026-12-14-1:
   *  the −/+ alone at the far right was easy to miss). The others stay for that round's record: the
   *  old −/+ stepper, a highlighted row with the count line (Luma), two cards "One act / Several". */
  actsPicker?: "stepper" | "chips" | "row" | "cards";
  /** With several acts, how they share the evening (round 2026-12-15-2, decided: "format", the
   *  default): choose headliner and openers (two lengths) or co-plateau (one), all in the lineup
   *  section. "lengths": the two lengths only. false: the look before, the length under « Quand ». */
  setsFormat?: "lengths" | "format" | false;
  /** While the Calls are being saved: the button waits. */
  saving?: boolean;
  /** Why saving failed ("You already have a Call on…"), shown under the button. */
  saveError?: string;
  /** Under the button, e.g. "Cancel this night" when editing. */
  footer?: React.ReactNode;
  /**
   * Saves a new contact to venue_contacts right away (« Save contact »); resolves to the saved
   * contact, or null when it couldn't. Without it, a new contact is only saved with the Call.
   */
  onSaveContact?: (contact: { name: string; role: string | null; phone: string }) => Promise<VenueContact | null>;
  /** The Calls to insert, and the venue profile's load-in note (saved back when it changed). */
  onPublish: (calls: NewCall[], venue: { load_in_notes: string | null }) => void;
};

const PHONE = /^\+?[\d\s.()-]{6,}$/;

// Post a Call (Wonder: Venue Desktop Post A Call; benchmark venues.md §2): one page, several dates
// at once (one Call per day, no recurrence), the same times for all, a −/+ for acts wanted that
// reads like the artists' card, and a live preview. No drafts (none in the data model).
export function PostCallForm(props: PostCallFormProps) {
  const { copy: t, lang } = props;
  const dateLocale = lang === "fr" ? fr : enGB;
  const today = parseISO(props.today);

  const initial = props.initial;
  const editing = !!initial;
  // No saved contact: an empty state and « Add a contact » (review round 2026-12-06-3, option B).
  const [addedContacts, setAddedContacts] = useState<VenueContact[]>([]);
  // Saved here, until the page's own list has them too (the server action refreshes it).
  const contacts = [...props.contacts, ...addedContacts.filter((c) => !props.contacts.some((p) => p.id === c.id))];
  const contactButton = contacts.length === 0;
  const [title, setTitle] = useState(initial?.title ?? "");
  // A Call per day at most: a pre-filled day is dropped if it's past or already has one.
  const [dates, setDates] = useState<Date[]>(() =>
    initial
      ? [parseISO(initial.date)]
      : (props.initialDates ?? []).map((d) => parseISO(d)).filter((d) => d >= today && !props.existingCallDates.includes(formatDate(d, "yyyy-MM-dd"))),
  );
  const [loadIn, setLoadIn] = useState(initial?.loadIn ?? "18:00");
  const [doors, setDoors] = useState(initial?.doors ?? "20:00");
  const [setLength, setSetLength] = useState(initial?.setLength ?? "45");
  const [headlinerLength, setHeadlinerLength] = useState(initial?.headlinerLength ?? "60");
  const [format, setFormat] = useState<"roles" | "coplateau">(initial?.setFormat ?? "roles");
  const setsFormat = props.setsFormat ?? "format";
  const [chosenDeadline, setDeadline] = useState<Deadline>(initial ? (initial.closesOn ? "date" : "none") : "twoWeeks");
  const [deadlineDate, setDeadlineDate] = useState(initial?.closesOn ?? "");
  const [acts, setActs] = useState(initial?.acts ?? 1);
  // Proposal 8: with several acts, the set field may be the openers' one.
  const withRoles = !!(props.setsFormat ?? "format") && acts > 1 && ((props.setsFormat ?? "format") === "lengths" || format === "roles");
  const [genres, setGenres] = useState<string[]>(initial?.genres ?? []);
  const [minAudience, setMinAudience] = useState<AudienceMinimum | "">(initial?.minAudience ?? "");
  const a = audienceCopy(lang);
  const [about, setAbout] = useState(initial?.about ?? "");
  const [payType, setPayType] = useState<PayType>(initial?.payType ?? "fixed_rate");
  const [amount, setAmount] = useState(initial?.amount ?? "");
  const [split, setSplit] = useState(initial?.split ?? "70");
  const [perks, setPerks] = useState(initial?.perks ?? "");
  const [payTiming, setPayTiming] = useState<PayTiming | "">(initial?.payTiming ?? "");
  const [loadInNotes, setLoadInNotes] = useState(props.loadInNotes ?? "");
  const [contactChoice, setContactChoice] = useState<string>(initial?.contact ?? props.contacts[0]?.id ?? (contactButton ? "none" : "new"));
  const [newContact, setNewContact] = useState({ name: "", role: "", phone: "" });
  // « Save contact »: tried once (shows the field errors), saving, or refused.
  const [contactTried, setContactTried] = useState(false);
  const [contactSaving, setContactSaving] = useState(false);
  const [contactFailed, setContactFailed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const sorted = [...dates].sort((a, b) => a.getTime() - b.getTime());
  const day = (date: Date) => formatDate(date, "EEE d MMM", { locale: dateLocale });
  const list = (items: string[]) => new Intl.ListFormat(lang, { type: "conjunction" }).format(items);
  const existing = props.existingCallDates.map((d) => parseISO(d));

  // "1 week before" and "2 weeks before" are only offered when they land on or after today for every
  // chosen night; "Pick a date" needs at least one day between today and the first night. If the
  // venue's choice stops being possible (it added a nearer night), the next later one is used and
  // the hint says so; removing that night brings the choice back.
  const firstNight = sorted[0];
  const lastDeadlineDay = firstNight ? subDays(firstNight, 1) : undefined;
  const possible: Record<Deadline, boolean> = {
    none: true,
    week: !firstNight || subDays(firstNight, 7) >= today,
    twoWeeks: !firstNight || subDays(firstNight, 14) >= today,
    date: !lastDeadlineDay || lastDeadlineDay >= today,
  };
  const fallbacks: Record<Deadline, Deadline[]> = { twoWeeks: ["week", "none"], week: ["none"], date: ["none"], none: [] };
  const deadline: Deadline = possible[chosenDeadline] ? chosenDeadline : fallbacks[chosenDeadline].find((d) => possible[d]) ?? "none";
  const tooClose = (["week", "twoWeeks", "date"] as const).filter((d) => !possible[d]);
  const tooCloseNote = firstNight && tooClose.length
    ? [
        t.deadlineTooClose.replace("{dates}", day(firstNight)).replace("{options}", list(tooClose.map((d) => `“${t.deadlineOptions[d]}”`))),
        deadline !== chosenDeadline ? t.deadlineSwitched.replace("{fallback}", t.deadlineOptions[deadline]) : "",
      ].filter(Boolean).join(" ")
    : undefined;

  // When applications close for one Call: the end of the chosen day ("at midnight").
  const closesOn = (date: Date): Date | null => {
    if (deadline === "week") return subDays(date, 7);
    if (deadline === "twoWeeks") return subDays(date, 14);
    if (deadline === "date" && deadlineDate) return parseISO(deadlineDate);
    return null;
  };

  // A deadline must be on or after today and before the night itself (applying is refused after it).
  // Editing a Call whose saved deadline has passed keeps it as it is.
  const keptDeadline = editing && deadline === "date" && deadlineDate === initial?.closesOn;
  const pastFor = sorted.filter((date) => {
    const close = closesOn(date);
    return close !== null && close < today && !keptDeadline;
  });
  const tooLateFor = sorted.filter((date) => {
    const close = closesOn(date);
    return close !== null && close >= date;
  });
  const deadlineError =
    deadline === "date" && !deadlineDate
      ? t.errors.deadlineMissing
      : pastFor.length
        ? t.errors.deadlinePast.replace("{dates}", list(pastFor.map(day)))
        : tooLateFor.length
          ? t.errors.deadlineTooLate.replace("{dates}", list(tooLateFor.map(day)))
          : undefined;

  // "Someone else" with nothing typed is no contact yet: the night can still be published.
  const newContactStarted = contactChoice === "new" && !!(newContact.name.trim() || newContact.phone.trim() || newContact.role.trim());
  const errors = {
    dates: sorted.length === 0 ? t.errors.dates : undefined,
    deadline: sorted.length ? deadlineError : undefined,
    doors: !doors ? t.errors.doors : undefined,
    amount: payType === "fixed_rate" && !/^\d+([.,]\d{1,2})?$/.test(amount.trim()) ? t.errors.amount : undefined,
    split: payType === "door_split" && !(/^\d+$/.test(split) && Number(split) <= 100) ? t.errors.split : undefined,
    contactName: newContactStarted && !newContact.name.trim() ? t.errors.contactName : undefined,
    contactPhone: newContactStarted && !PHONE.test(newContact.phone.trim()) ? t.errors.contactPhone : undefined,
  };
  // Errors show once the venue tries to publish, then update as it fixes them.
  const shown: Partial<typeof errors> = submitted ? errors : { deadline: errors.deadline };
  const contactErrors = { name: newContact.name.trim() ? undefined : t.errors.contactName, phone: PHONE.test(newContact.phone.trim()) ? undefined : t.errors.contactPhone };
  if (contactTried) {
    shown.contactName = contactErrors.name;
    shown.contactPhone = contactErrors.phone;
  }

  function closeNewContact(choice: string) {
    setContactChoice(choice);
    setNewContact({ name: "", role: "", phone: "" });
    setContactTried(false);
    setContactFailed(false);
  }

  async function saveContact() {
    setContactTried(true);
    setContactFailed(false);
    if (!props.onSaveContact || contactErrors.name || contactErrors.phone) return;
    setContactSaving(true);
    const saved = await props.onSaveContact({ name: newContact.name.trim(), role: newContact.role.trim() || null, phone: newContact.phone.trim() }).catch(() => null);
    setContactSaving(false);
    if (!saved) return setContactFailed(true);
    setAddedContacts((list) => [...list, saved]);
    closeNewContact(saved.id);
  }
  // The list beside Publish only fills once it was pressed (the fields show their own errors).
  const problems = submitted ? (Object.values(errors).filter(Boolean) as string[]) : [];

  const genreLabels = props.genres.filter((g) => genres.includes(g.value)).map((g) => g.label);
  const looking = plural(t.looking, acts);
  const payAmount = payType === "fixed_rate" && amount ? `€${amount.trim()}` : payType === "door_split" ? `${split} / ${100 - Number(split || 0)}` : undefined;
  const dateLine = [sorted[0] ? day(sorted[0]) : undefined, title.trim() || genreLabels.slice(0, 2).join(", ") || undefined]
    .filter(Boolean)
    .join(" · ");

  function publish() {
    setSubmitted(true);
    if (props.saving || Object.values(errors).some(Boolean)) return;
    props.onPublish(
      sorted.map((date) => {
        const close = closesOn(date);
        return {
          date: formatDate(date, "yyyy-MM-dd"),
          title: title.trim() || null,
          load_in_time: loadIn || null,
          doors_time: doors,
          set_length_minutes: setLength ? Number(setLength) : null,
          set_format: setsFormat && acts > 1 ? (setsFormat === "lengths" ? "roles" : format) : null,
          headliner_set_length_minutes: withRoles && headlinerLength ? Number(headlinerLength) : null,
          pay_type: payType,
          pay_amount: payType === "fixed_rate" ? Number(amount.replace(",", ".")) : null,
          door_split_artist_percent: payType === "door_split" ? Number(split) : null,
          pay_timing: payType !== "other" && payTiming ? payTiming : null,
          night_contact:
            contactChoice === "new"
              ? !newContactStarted
                ? null
                : { name: newContact.name.trim(), role: newContact.role.trim() || null, phone: newContact.phone.trim() }
              : contactChoice === "none"
                ? null
                : { id: contactChoice },
          perks: perks.split(",").map((perk) => perk.trim()).filter(Boolean),
          desired_artist_count: acts,
          min_audience: minAudience || null,
          description: about.trim() || null,
          // Midnight at the end of the closing day, in the venue's time zone (the browser's).
          applications_close_at: close ? addDays(close, 1).toISOString() : null,
          genres,
        };
      }),
      { load_in_notes: loadInNotes.trim() || null },
    );
  }

  return (
    <div className="flex flex-col gap-lg px-inset-md py-10 lg:px-inset-lg xl:px-10">
      <header className="flex items-start justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h1 className="text-display-sm font-title">{editing ? t.editing.title : t.title}</h1>
          <p className="text-body text-muted-foreground">{editing ? t.editing.intro : t.intro}</p>
        </div>
        <Button asChild variant="outline" size="icon-lg" className="rounded-full">
          <Link href={props.closeHref} aria-label={editing ? t.editing.close : t.close}>
            <XIcon />
          </Link>
        </Button>
      </header>

      <div className="flex flex-col gap-lg xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-md">
          {/* Name */}
          <Section>
            <Field label={`${t.name} ${t.optional}`} htmlFor="call-title" hint={t.nameHint}>
              <Input
                id="call-title"
                maxLength={80}
                value={title}
                placeholder={t.namePlaceholder}
                onChange={(event) => setTitle(event.target.value)}
                aria-describedby={fieldIds("call-title").message}
              />
            </Field>
          </Section>

          {/* When */}
          <Section title={t.when} hint={editing ? t.editing.whenHint : t.whenHint}>
            <div className="grid gap-lg md:grid-cols-[auto_1fr]">
              <div className="flex flex-col gap-sm">
                <Calendar
                  mode="multiple"
                  selected={dates}
                  onSelect={(next) => {
                    // Editing moves the one night: the day just picked replaces it.
                    const added = (next ?? []).filter((d) => !dates.some((x) => isSameDay(x, d)));
                    setDates(editing && added.length ? [added[0]] : (next ?? []));
                  }}
                  locale={dateLocale}
                  weekStartsOn={1}
                  // Opens on the pre-filled night when there is one (from the Calendar), else this month.
                  defaultMonth={dates[0] ?? today}
                  disabled={{ before: today }}
                  modifiers={{ hasCall: existing }}
                  modifiersClassNames={{
                    hasCall:
                      "relative after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-status-availability-open",
                  }}
                  aria-label={t.calendarLabel}
                  className="bg-transparent p-0 [--cell-size:--spacing(10)]"
                />
                <p className="text-caption text-muted-foreground">{t.hasCallNote}</p>
              </div>

              <div className="flex min-w-0 flex-col gap-md">
                <div className="flex flex-col gap-sm">
                  <p className="text-label font-title">{t.selectedDates}</p>
                  {sorted.length ? (
                    <ul className="flex flex-wrap gap-sm">
                      {sorted.map((date) => (
                        <li key={date.toISOString()}>
                          <button
                            type="button"
                            onClick={() => setDates(dates.filter((d) => !isSameDay(d, date)))}
                            aria-label={t.removeDate.replace("{date}", day(date))}
                            className="inline-flex h-9 items-center gap-xs rounded-full bg-secondary pr-2 pl-3 text-label outline-none hover:bg-overlay-pressed focus-visible:ring-[3px] focus-visible:ring-ring/50"
                          >
                            {day(date)}
                            <XIcon aria-hidden className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-label text-muted-foreground">{t.noDates}</p>
                  )}
                  {shown.dates && (
                    <p role="alert" className="text-caption text-error">
                      {shown.dates}
                    </p>
                  )}
                </div>

                <div className={cn("grid gap-sm", setsFormat ? "grid-cols-2 sm:max-w-md" : "grid-cols-3")}>
                  <Field label={t.loadIn} htmlFor="call-load-in">
                    <Input id="call-load-in" type="time" className="px-3" value={loadIn} onChange={(event) => setLoadIn(event.target.value)} />
                  </Field>
                  <Field label={t.doors} htmlFor="call-doors" error={shown.doors}>
                    <Input
                      id="call-doors"
                      type="time"
                      className="px-3"
                      required
                      value={doors}
                      aria-invalid={!!shown.doors}
                      aria-describedby={shown.doors ? fieldIds("call-doors").message : undefined}
                      onChange={(event) => setDoors(event.target.value)}
                    />
                  </Field>
                  {setsFormat ? null : (
                  <Field label={t.setLength} htmlFor="call-set">
                    <div className="relative">
                      <Input
                        id="call-set"
                        inputMode="numeric"
                        value={setLength}
                        onChange={(event) => setSetLength(event.target.value.replace(/\D/g, "").slice(0, 3))}
                        className="pr-12"
                      />
                      <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label text-muted-foreground">
                        {t.minutes}
                      </span>
                    </div>
                  </Field>
                  )}
                </div>
                {editing ? null : <p className="text-caption text-muted-foreground">{t.sameTimes}</p>}

                <Field label={t.deadline} group error={shown.deadline} hint={
                  [
                    tooCloseNote,
                    deadline === "none"
                      ? t.deadlineNone
                      : sorted.length && (deadline !== "date" || deadlineDate)
                        ? t.deadlineNote.replace("{dates}", list([...new Set(sorted.map((d) => day(closesOn(d)!)))]))
                        : undefined,
                  ].filter(Boolean).join(" ") || undefined
                }>
                  <ChoiceChips
                    type="single"
                    options={(["none", "week", "twoWeeks", "date"] as const).map((value) => ({ value, label: t.deadlineOptions[value], disabled: !possible[value] }))}
                    value={deadline}
                    onValueChange={(value) => value && setDeadline(value as Deadline)}
                  />
                  {deadline === "date" && (
                    <Field label={t.deadlineDate} htmlFor="call-deadline" className="max-w-56">
                      <Input id="call-deadline" type="date" min={props.today} max={lastDeadlineDay ? formatDate(lastDeadlineDay, "yyyy-MM-dd") : undefined} value={deadlineDate} onChange={(event) => setDeadlineDate(event.target.value)} />
                    </Field>
                  )}
                </Field>
              </div>
            </div>
          </Section>

          {/* Lineup */}
          <Section title={t.lineup}>
            <ActsPicker
              layout={props.actsPicker ?? "chips"}
              copy={t}
              acts={acts}
              setActs={setActs}
              min={Math.max(1, props.minActs ?? 0)}
              looking={looking}
            />
            {/* The set length lives here, by the number of acts, so it never moves (Mía, round 2026-12-15-2). */}
            {setsFormat ? (
              <div className="flex flex-col gap-sm">
                {setsFormat === "format" && acts > 1 ? (
                  <Field label={t.sets.format} group hint={format === "coplateau" ? t.sets.coplateauHint : undefined}>
                    <ChoiceChips
                      type="single"
                      aria-label={t.sets.format}
                      value={format}
                      onValueChange={(value) => value && setFormat(value as "roles" | "coplateau")}
                      options={[
                        { value: "roles", label: t.sets.roles },
                        { value: "coplateau", label: t.sets.coplateau },
                      ]}
                    />
                  </Field>
                ) : null}
                {withRoles ? (
                  <div className="grid max-w-md grid-cols-2 gap-sm">
                    <Field label={t.sets.opener} htmlFor="call-set-opener" hint={t.sets.rolesHint}>
                      <div className="relative">
                        <Input id="call-set-opener" inputMode="numeric" className="pr-12" value={setLength} onChange={(event) => setSetLength(event.target.value.replace(/\D/g, "").slice(0, 3))} />
                        <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label text-muted-foreground">
                          {t.minutes}
                        </span>
                      </div>
                    </Field>
                    <Field label={t.sets.headliner} htmlFor="call-set-headliner">
                      <div className="relative">
                        <Input id="call-set-headliner" inputMode="numeric" className="pr-12" value={headlinerLength} onChange={(event) => setHeadlinerLength(event.target.value.replace(/\D/g, "").slice(0, 3))} />
                        <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label text-muted-foreground">
                          {t.minutes}
                        </span>
                      </div>
                    </Field>
                  </div>
                ) : (
                  <Field label={t.setLength} htmlFor="call-set" className="max-w-56">
                    <div className="relative">
                      <Input id="call-set" inputMode="numeric" value={setLength} onChange={(event) => setSetLength(event.target.value.replace(/\D/g, "").slice(0, 3))} className="pr-12" />
                      <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label text-muted-foreground">
                        {t.minutes}
                      </span>
                    </div>
                  </Field>
                )}
              </div>
            ) : null}
            <Field label={t.lookingFor} htmlFor="call-genres" hint={t.anyGenre}>
              <GenreSelect
                inputId="call-genres"
                options={props.genres}
                value={genres}
                onChange={setGenres}
                popular={props.popularGenres}
                copy={t.genres}
              />
            </Field>
            <Field label={`${a.callLabel} ${t.optional}`} group hint={a.callHint}>
              <ChoiceChips
                type="single"
                aria-label={a.callLabel}
                value={minAudience || "any"}
                onValueChange={(value) => setMinAudience(value === "any" || !value ? "" : (value as AudienceMinimum))}
                options={[{ value: "any", label: a.any }, ...audienceMinimums.map((value) => ({ value, label: `${a.minimum[value]} ${a.people}` }))]}
              />
            </Field>
            <Field label={`${t.about} ${t.optional}`} htmlFor="call-about">
              <Textarea id="call-about" maxLength={2000} value={about} placeholder={t.aboutPlaceholder} onChange={(event) => setAbout(event.target.value)} />
            </Field>
          </Section>

          {/* Pay */}
          <Section title={t.pay}>
            <div className="flex flex-col gap-md sm:flex-row sm:items-start">
              <ToggleGroupPrimitive.Root
                type="single"
                value={payType}
                onValueChange={(value) => value && setPayType(value as PayType)}
                aria-label={t.pay}
                className="flex w-fit rounded-md border p-1"
              >
                {(["fixed_rate", "door_split", "other"] as const).map((value) => (
                  <ToggleGroupPrimitive.Item
                    key={value}
                    value={value}
                    className="h-10 rounded-sm px-4 text-label text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=on]:bg-secondary data-[state=on]:font-title data-[state=on]:text-foreground"
                  >
                    {t.payTypes[value]}
                  </ToggleGroupPrimitive.Item>
                ))}
              </ToggleGroupPrimitive.Root>

              {payType === "fixed_rate" && (
                <PayInput id="call-amount" label={t.perAct} value={amount} onChange={setAmount} error={shown.amount} />
              )}
              {payType === "door_split" && (
                <PayInput id="call-split" label={t.toActs} value={split} onChange={(v) => setSplit(v.replace(/\D/g, "").slice(0, 3))} error={shown.split} />
              )}
              {payType === "other" && <p className="self-center text-label text-muted-foreground">{t.unpaidNote}</p>}
            </div>
            {payType !== "other" && (
              <Field label={`${t.payTiming} ${t.optional}`} group>
                <ChoiceChips
                  type="single"
                  aria-label={t.payTiming}
                  value={payTiming}
                  onValueChange={(value) => setPayTiming(value as PayTiming | "")}
                  options={(["on_the_night", "after_the_night"] as const).map((value) => ({ value, label: t.payTimings[value] }))}
                />
              </Field>
            )}
            <Field label={`${t.perks} ${t.optional}`} htmlFor="call-perks">
              <Input id="call-perks" value={perks} placeholder={t.perksPlaceholder} onChange={(event) => setPerks(event.target.value)} />
            </Field>
          </Section>

          {/* On the night: shown to confirmed acts on their Gig page (decision 25 Nov 2026). */}
          <Section title={t.onTheNight} hint={t.onTheNightHint}>
            <Field label={`${t.loadInNotes} ${t.optional}`} htmlFor="call-load-in-notes" hint={t.loadInNotesHint}>
              <Input
                id="call-load-in-notes"
                maxLength={300}
                value={loadInNotes}
                placeholder={t.loadInNotesPlaceholder}
                onChange={(event) => setLoadInNotes(event.target.value)}
                aria-describedby={fieldIds("call-load-in-notes").message}
              />
            </Field>
            {contactButton ? (
              <Field label={t.contact} group>
                {contactChoice === "new" ? null : (
                  <div className="flex flex-col items-start gap-md rounded-card border border-dashed px-inset-md py-4">
                    <p className="text-body text-muted-foreground">{t.contactEmpty}</p>
                    <Button type="button" variant="outline" onClick={() => setContactChoice("new")}>
                      <PlusIcon aria-hidden />
                      {t.contactAdd}
                    </Button>
                  </div>
                )}
              </Field>
            ) : (
            <Field label={t.contact} group>
              <ChoiceChips
                type="single"
                aria-label={t.contact}
                value={contactChoice}
                onValueChange={(value) => value && setContactChoice(value)}
                options={[
                  ...contacts.map((c) => ({ value: c.id, label: c.role ? `${c.name} · ${c.role}` : c.name })),
                  { value: "new", label: t.contactNew },
                  { value: "none", label: t.contactNone },
                ]}
              />
            </Field>
            )}
            {contactChoice === "new" && (
              <div className="flex flex-col gap-sm">
                <div className="grid gap-md sm:grid-cols-3">
                  <Field label={t.contactName} htmlFor="contact-name" error={shown.contactName}>
                    <Input
                      id="contact-name"
                      autoComplete="off"
                      value={newContact.name}
                      onChange={(event) => setNewContact((c) => ({ ...c, name: event.target.value }))}
                      aria-invalid={!!shown.contactName}
                      aria-describedby={fieldIds("contact-name").message}
                    />
                  </Field>
                  <Field label={`${t.contactRole} ${t.optional}`} htmlFor="contact-role">
                    <ContactRoleField id="contact-role" copy={t.contactRoles} value={newContact.role} onChange={(role) => setNewContact((c) => ({ ...c, role }))} />
                  </Field>
                  <Field label={t.contactPhone} htmlFor="contact-phone" error={shown.contactPhone}>
                    <Input
                      id="contact-phone"
                      type="tel"
                      autoComplete="off"
                      value={newContact.phone}
                      onChange={(event) => setNewContact((c) => ({ ...c, phone: event.target.value }))}
                      aria-invalid={!!shown.contactPhone}
                      aria-describedby={fieldIds("contact-phone").message}
                    />
                  </Field>
                </div>
                <p className="text-label text-muted-foreground">{t.contactSaved}</p>
                {contactFailed ? (
                  <p role="alert" className="text-caption text-error">
                    {t.errors.contactFailed}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-sm">
                  {props.onSaveContact ? (
                    <Button type="button" variant="outline" onClick={saveContact} disabled={contactSaving}>
                      {contactSaving ? t.contactSaving : t.contactSave}
                    </Button>
                  ) : null}
                  <Button type="button" variant="ghost" onClick={() => closeNewContact(contacts[0]?.id ?? "none")} disabled={contactSaving}>
                    {t.contactCancel}
                  </Button>
                </div>
              </div>
            )}
          </Section>
        </div>

        {/* Preview, backline, publish */}
        <aside className="flex w-full flex-col gap-md xl:sticky xl:top-6 xl:w-96 xl:shrink-0">
          <p className="flex items-center gap-xs text-caption font-title text-muted-foreground uppercase">
            <EyeIcon aria-hidden className="size-4" />
            {t.preview}
          </p>
          <AvailabilityCard
            call={{
              venueName: props.venue.name,
              coverSrc: props.venue.coverSrc,
              payType: t.payTypes[payType],
              payAmount,
              dateLine: dateLine || "…",
              genres: genreLabels,
              countLine: looking,
            }}
          />

          <div className="flex gap-sm rounded-card border p-inset-md">
            <SpeakerIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="flex min-w-0 flex-1 flex-col gap-xs">
              <div className="flex items-baseline justify-between gap-sm">
                <p className="text-label font-title">{t.backline}</p>
                <Link href={props.editBacklineHref} className="text-label text-primary hover:underline">
                  {t.edit}
                </Link>
              </div>
              <p className="text-caption text-muted-foreground">{props.backline}</p>
            </div>
          </div>

          <div className="flex flex-col gap-md rounded-card border p-inset-md">
            {sorted.length > 0 && (
              <div className="flex flex-col gap-xs">
                <p className="text-body font-title">{plural(t.summary, sorted.length, { acts: plural(t.acts, acts) })}</p>
                <p className="text-label text-muted-foreground">
                  {[list(sorted.map(day)), [t.payTypes[payType], payAmount].filter(Boolean).join(" ")].join(" · ")}
                </p>
              </div>
            )}
            <Button size="lg" className="w-full" onClick={publish} disabled={props.saving}>
              {props.saving
                ? editing ? t.editing.saving : t.publishing
                : editing ? t.editing.save : sorted.length ? plural(t.publish, sorted.length) : t.publish.none}
            </Button>
            {problems.length > 0 || props.saveError ? (
              <div role="alert">
                <ul className="flex flex-col gap-xs text-caption text-error">
                  {[...problems, ...(props.saveError ? [props.saveError] : [])].map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {props.footer}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ActsPicker({
  layout,
  copy: t,
  acts,
  setActs,
  min,
  looking,
}: {
  layout: "stepper" | "chips" | "row" | "cards";
  copy: PostCallCopy;
  acts: number;
  setActs: (n: number) => void;
  min: number;
  looking: string;
}) {
  const [more, setMore] = useState(acts > 4);
  const [several, setSeveral] = useState(acts > 1);
  const stepper = (severalMin = min) => (
    <NumberStepper value={acts} onChange={setActs} min={severalMin} max={20} label={t.actsWanted} fewerLabel={t.fewer} moreLabel={t.more} />
  );
  const note = <p className="text-label text-muted-foreground">{t.actsNote.replace("{count}", looking)}</p>;

  if (layout === "chips") {
    const options = [1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n), disabled: n < min }));
    return (
      <Field label={t.actsWanted} group>
        <div className="flex flex-wrap items-center gap-md">
          <ChoiceChips
            type="single"
            aria-label={t.actsWanted}
            value={more ? "more" : String(acts)}
            onValueChange={(value) => {
              if (!value) return;
              if (value === "more") {
                setMore(true);
                setActs(Math.max(acts, 5));
              } else {
                setMore(false);
                setActs(Number(value));
              }
            }}
            options={[...options, { value: "more", label: t.actsChoice.more }]}
          />
          {more ? stepper(Math.max(min, 5)) : null}
        </div>
        {note}
      </Field>
    );
  }

  if (layout === "row") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-md rounded-card border border-primary/40 bg-primary/5 p-inset-md">
        <div className="flex flex-col gap-0.5">
          <p className="text-label text-muted-foreground">{t.actsWanted}</p>
          <p aria-live="polite" className="text-title-md font-title">{looking}</p>
          <p className="text-label text-muted-foreground">{t.actsChoice.rowNote}</p>
        </div>
        {stepper()}
      </div>
    );
  }

  if (layout === "cards") {
    const card = (on: boolean) =>
      cn("flex flex-1 flex-col gap-0.5 rounded-card border p-inset-md text-left transition-colors outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50", on ? "border-primary bg-primary/10 ring-1 ring-primary" : "border-border");
    return (
      <Field label={t.actsWanted} group>
        <div role="radiogroup" aria-label={t.actsWanted} className="flex flex-col gap-sm sm:flex-row">
          <button type="button" role="radio" aria-checked={!several} disabled={min > 1} className={cn(card(!several), "disabled:opacity-50")} onClick={() => { setSeveral(false); setActs(1); }}>
            <span className="text-body font-title">{t.actsChoice.one}</span>
            <span className="text-label text-muted-foreground">{t.actsChoice.oneHint}</span>
          </button>
          <button type="button" role="radio" aria-checked={several} className={card(several)} onClick={() => { setSeveral(true); setActs(Math.max(acts, 2)); }}>
            <span className="text-body font-title">{t.actsChoice.several}</span>
            <span className="text-label text-muted-foreground">{t.actsChoice.severalHint}</span>
          </button>
        </div>
        {several ? (
          <div className="flex items-center justify-between gap-md">
            {note}
            {stepper(Math.max(min, 2))}
          </div>
        ) : (
          note
        )}
      </Field>
    );
  }

  return (
    <div className="flex items-center justify-between gap-md">
      <div className="flex flex-col">
        <p className="text-body font-title">{t.actsWanted}</p>
        {note}
      </div>
      {stepper()}
    </div>
  );
}

function Section({ title, hint, children }: { title?: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-md rounded-card border bg-card p-inset-lg">
      {title && (
        <SectionHeading trailing={hint ? <p className="text-label text-muted-foreground">{hint}</p> : undefined} className="flex-wrap">
          {title}
        </SectionHeading>
      )}
      {children}
    </section>
  );
}

function PayInput({ id, label, value, onChange, error }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div className="flex flex-col gap-xs">
      <div className="relative w-56">
        <Input
          id={id}
          inputMode="decimal"
          value={value}
          aria-label={label}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="pr-32"
        />
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label text-muted-foreground">
          {label}
        </span>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}
