"use client";

import { useState } from "react";
import {
  ChevronRightIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/showtime/avatar";
import {
  ChoiceChips,
  type ChipOption,
} from "@/components/showtime/choice-chips";
import { Field, fieldIds } from "@/components/showtime/field";
import { ListCard } from "@/components/showtime/list-card";
import { SectionHeading } from "@/components/showtime/section-heading";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** artist_members + their needs (artist_backline_requirements.member_id). */
export type Member = {
  id: string;
  name: string;
  instruments: string[];
  needs: string[];
};

type MemberEditorProps = {
  copy: ArtistOnboardingCopy;
  members: Member[];
  /** The whole band's needs (no member): the PA, monitors. Slugs. */
  bandNeeds: string[];
  /** All equipment tags (slug + label). */
  equipment: ChipOption[];
  onChange: (value: { members: Member[]; bandNeeds: string[] }) => void;
  /** Show "The whole band needs" under the list (default). Off where another screen asks it. */
  showBand?: boolean;
  /** Solo acts: one member, no "Add a member". */
  maxMembers?: number;
  /** The list's heading level: h3 inside a titled section (default), h2 right under the page title. */
  headingAs?: "h2" | "h3";
  /** The act's name, for "Member of <act>" at the top of the sheet. */
  actName?: string;
  /** Where the member's sheet opens: bottom on phones (onboarding, default), right on desktop (profile editor). */
  sheetSide?: "bottom" | "right";
};

// Equipment suggested for an instrument, so a member's screen starts with what matters (drums:
// each part of the kit, since drummers bring some parts and not others: review 28 Nov 2026).
const suggestions: [RegExp, string[]][] = [
  [
    /drum|batter/i,
    [
      "full-drum-kit",
      "kick-drum",
      "snare-only",
      "toms",
      "cymbals",
      "drum-hardware",
      "kick-pedal",
      "drum-throne",
      "drum-mic-kit",
    ],
  ],
  [/bass|basse/i, ["bass-combo-amp", "bass-head-cabinet", "di-box-passive"]],
  [
    /guit/i,
    ["guitar-combo-amp", "guitar-stack", "guitar-stands", "instrument-cables"],
  ],
  [
    /vocal|voice|chant|sing/i,
    ["vocal-mic-dynamic", "mic-stands", "wedge-monitors"],
  ],
  [
    /key|clavier|piano|synth/i,
    ["keyboard-synth", "keyboard-amp", "keyboard-stand", "di-box-active"],
  ],
];
const suggestedFor = (instruments: string[]) => [
  ...new Set(
    instruments.flatMap((i) =>
      suggestions.filter(([re]) => re.test(i)).flatMap(([, slugs]) => slugs),
    ),
  ),
];

// The act's members (decision 28 Nov 2026): a list, each member opening in a sheet over the act, so
// it reads as one person inside the act (review 2026-12-03 round 3, benchmark: Fresha's step-up
// layer, the Slopes/Airbnb bottom sheets; same pattern as GearDetailsSheet and Apply). Each member
// has a name, what they play and what they need; the whole band's needs sit under the list. Used by
// onboarding and the profile editor.
export function MemberEditor({
  copy,
  members,
  bandNeeds,
  equipment,
  onChange,
  showBand = true,
  maxMembers,
  headingAs = "h3",
  actName,
  sheetSide = "bottom",
}: MemberEditorProps) {
  const t = copy.members;
  const [editing, setEditing] = useState<string | null>(null);
  const label = (slug: string) =>
    equipment.find((e) => e.value === slug)?.label ?? slug;
  const member = members.find((m) => m.id === editing);

  function save(next: Member) {
    onChange({
      members: members.map((m) => (m.id === next.id ? next : m)),
      bandNeeds,
    });
  }

  function add() {
    const fresh: Member = {
      id: crypto.randomUUID(),
      name: "",
      instruments: [],
      needs: [],
    };
    onChange({ members: [...members, fresh], bandNeeds });
    setEditing(fresh.id);
  }

  // Closing a member that was just added and left empty drops it, rather than leaving a blank row.
  function close() {
    if (member && !member.name.trim() && !member.instruments.length && !member.needs.length && members.length > 1)
      onChange({ members: members.filter((m) => m.id !== member.id), bandNeeds });
    setEditing(null);
  }

  const position = member ? members.findIndex((m) => m.id === member.id) + 1 : 0;
  const sheet = (
    <Sheet open={!!member} onOpenChange={(open) => (open ? null : close())}>
      <SheetContent
        side={sheetSide}
        className={cn(
          "gap-0 overflow-y-auto bg-card",
          sheetSide === "bottom" ? "mx-auto max-h-[90dvh] w-full max-w-md rounded-t-[20px]" : "w-full sm:max-w-md",
        )}
      >
        {member ? (
          <>
            <SheetHeader className="gap-0.5 p-inset-md pr-12">
              {sheetSide === "bottom" ? <div aria-hidden className="mx-auto mb-sm h-1 w-10 rounded-full bg-border" /> : null}
              <SheetDescription className="text-caption">
                {[actName?.trim() ? t.memberOf.replace("{act}", actName.trim()) : null, t.position.replace("{n}", String(position)).replace("{total}", String(members.length))]
                  .filter(Boolean)
                  .join(" · ")}
              </SheetDescription>
              <SheetTitle className="text-title-sm font-title">{member.name.trim() || t.newMember}</SheetTitle>
            </SheetHeader>
            <div className="px-inset-md pb-inset-md">
              <MemberScreen
                key={member.id}
                copy={copy}
                member={member}
                equipment={equipment}
                canRemove={members.length > 1}
                onChange={save}
                onRemove={() => {
                  onChange({
                    members: members.filter((m) => m.id !== member.id),
                    bandNeeds,
                  });
                  setEditing(null);
                }}
                onDone={() => setEditing(null)}
              />
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );

  return (
    <div className="flex flex-col gap-md">
      {sheet}
      <div className="flex flex-col gap-sm">
        <SectionHeading as={headingAs} aside={plural(t.people, members.length)} className="text-label">
          {t.title}
        </SectionHeading>
        <ListCard aria-label={t.title}>
          {members.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setEditing(m.id)}
                className="flex w-full items-center gap-sm px-inset-md py-3 text-left outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <Avatar kind="act" size="sm" name={m.name || "?"} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-label font-title">
                    <span className="sr-only">{t.edit.replace("{name}", "").trim()} </span>
                    {m.name || "…"}
                  </span>
                  <span className="truncate text-caption text-muted-foreground">
                    {[
                      m.instruments.join(", "),
                      m.needs.length
                        ? t.needsLine.replace(
                            "{needs}",
                            m.needs.map(label).join(", ").toLowerCase(),
                          )
                        : t.bringsAll,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground"
                />
              </button>
            </li>
          ))}
        </ListCard>
        {maxMembers === undefined || members.length < maxMembers ? (
        <Button variant="outline" className="w-fit" onClick={add}>
          <PlusIcon aria-hidden />
          {t.add}
        </Button>
        ) : null}
      </div>
      {showBand ? (
        <div className="flex flex-col gap-sm">
          <div className="flex flex-col gap-0.5">
            <SectionHeading as={headingAs}>{t.band}</SectionHeading>
            <p className="text-caption text-muted-foreground">{t.bandHint}</p>
          </div>
          <ChoiceChips
            type="multiple"
            aria-label={t.band}
            value={bandNeeds}
            onValueChange={(next) => onChange({ members, bandNeeds: next })}
            options={equipment.filter(
              (e) =>
                [
                  "main-pa-speakers",
                  "mixing-console",
                  "wedge-monitors",
                  "di-box-passive",
                  "mic-stands",
                  "xlr-cables",
                  "power-distribution",
                ].includes(e.value) || bandNeeds.includes(e.value),
            )}
          />
        </div>
      ) : null}
    </div>
  );
}

function MemberScreen({
  copy,
  member,
  equipment,
  canRemove,
  onChange,
  onRemove,
  onDone,
}: {
  copy: ArtistOnboardingCopy;
  member: Member;
  equipment: ChipOption[];
  canRemove: boolean;
  onChange: (m: Member) => void;
  onRemove: () => void;
  onDone: () => void;
}) {
  const t = copy.members;
  const [other, setOther] = useState("");
  // Closed until tapped, so an empty field doesn't read as something to fill (review 3 Dec 2026).
  const [otherOpen, setOtherOpen] = useState(false);
  const [all, setAll] = useState(false);
  const [tried, setTried] = useState(false);
  const common = copy.act.instruments;
  const instrumentOptions = [
    ...common,
    ...member.instruments.filter((i) => !common.includes(i)),
  ].map((i) => ({ value: i, label: i }));
  const suggested = suggestedFor(member.instruments);
  const needOptions = all
    ? equipment
    : equipment.filter(
        (e) => suggested.includes(e.value) || member.needs.includes(e.value),
      );
  const errors = {
    name: member.name.trim() ? undefined : t.nameRequired,
    instruments: member.instruments.length ? undefined : t.instrumentsRequired,
  };

  return (
    <div className="flex flex-col gap-md">
      <Field
        label={t.name}
        htmlFor={`member-${member.id}`}
        error={tried ? errors.name : undefined}
      >
        <Input
          id={`member-${member.id}`}
          maxLength={80}
          placeholder={t.namePlaceholder}
          value={member.name}
          onChange={(e) => onChange({ ...member, name: e.target.value })}
          aria-invalid={tried && !!errors.name}
          aria-describedby={fieldIds(`member-${member.id}`).message}
        />
      </Field>
      <Field
        label={t.instruments}
        group
        error={tried ? errors.instruments : undefined}
      >
        <ChoiceChips
          type="multiple"
          max={6}
          value={member.instruments}
          onValueChange={(instruments) => onChange({ ...member, instruments })}
          options={instrumentOptions}
        />
      </Field>
      {otherOpen ? (
        <form
          className="flex gap-sm"
          onSubmit={(e) => {
            e.preventDefault();
            const name = other.trim();
            if (name && !member.instruments.includes(name))
              onChange({ ...member, instruments: [...member.instruments, name] });
            setOther("");
            setOtherOpen(false);
          }}
        >
          <Input
            aria-label={t.otherInstrument}
            placeholder={t.otherPlaceholder}
            value={other}
            autoFocus
            onChange={(e) => setOther(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOtherOpen(false);
            }}
          />
          <Button type="submit" variant="outline" disabled={!other.trim()}>
            <PlusIcon aria-hidden />
            {t.addInstrument}
          </Button>
        </form>
      ) : (
        <Button
          variant="ghost"
          className="w-fit px-0 text-muted-foreground"
          onClick={() => setOtherOpen(true)}
        >
          <PlusIcon aria-hidden />
          {t.anotherInstrument}
        </Button>
      )}
      <div className="flex flex-col gap-sm">
        <div className="flex flex-col gap-0.5">
          <span className="text-label font-title">{t.needs}</span>
          <span className="text-caption text-muted-foreground">
            {t.needsHint}
          </span>
        </div>
        <ChoiceChips
          type="multiple"
          aria-label={t.needs}
          value={member.needs}
          onValueChange={(needs) => onChange({ ...member, needs })}
          options={needOptions}
        />
        <Button
          variant="link"
          className="w-fit px-0 text-muted-foreground"
          onClick={() => setAll(!all)}
          aria-expanded={all}
        >
          {all ? t.seeFewer : t.seeAll.replace("{n}", String(equipment.length))}
        </Button>
      </div>
      <div className="flex items-center justify-between gap-sm">
        {canRemove ? (
          <Button variant="ghost" className="text-error" onClick={onRemove}>
            <Trash2Icon aria-hidden />
            {t.remove.replace("{name}", member.name || "…")}
          </Button>
        ) : (
          <span />
        )}
        <Button
          onClick={() => {
            setTried(true);
            if (!errors.name && !errors.instruments) onDone();
          }}
        >
          {t.done}
        </Button>
      </div>
    </div>
  );
}
