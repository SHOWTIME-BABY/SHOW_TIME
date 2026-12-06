"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { ChevronRightIcon, FileUpIcon, PaperclipIcon, PlusIcon, Trash2Icon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { PastGigsCopy } from "@/i18n/app/past-gigs";
import type { PastGig } from "@/components/artist-app/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CityField, type CitySuggestion } from "@/components/showtime/city-field";
import { Field, fieldIds } from "@/components/showtime/field";
import { ListCard } from "@/components/showtime/list-card";
import { StatusBadge } from "@/components/showtime/status-badge";
import { cn } from "@/lib/utils";

/** What the sheet hands back. `proof`: a new file or link; null removes it; undefined keeps what's saved. */
export type PastGigDraft = {
  id?: string;
  venueName: string;
  town: string;
  playedOn: string;
  proof?: { file: File } | { url: string } | null;
};

export const PROOF_MAX_BYTES = 50 * 1024 * 1024; // past-gig-proofs bucket limit
export const PROOF_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "application/pdf", "video/mp4", "video/quicktime", "video/webm"];
export const PAST_GIGS_MAX = 50; // past_gigs trigger

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

/** "Paris · 14 Mar 2025", or what's missing. */
export function pastGigLine(gig: Pick<PastGig, "town" | "playedOn">, lang: Locale, missing: string) {
  if (!gig.town || !gig.playedOn) return missing;
  return `${gig.town} · ${format(parseISO(gig.playedOn), "d MMM yyyy", { locale: lang === "fr" ? fr : enGB })}`;
}

/** A gig that still needs something from the act: proof, or a new proof after a rejection. */
export const needsProof = (gig: PastGig) => gig.status === "waiting_for_proof" || gig.status === "rejected";

type PastGigsEditorProps = {
  copy: PastGigsCopy;
  lang: Locale;
  gigs: PastGig[];
  /** Saves one gig (new or changed) and returns it as saved, with its new status. */
  onSave: (draft: PastGigDraft) => Promise<PastGig>;
  onRemove: (id: string) => Promise<void>;
  /** "YYYY-MM-DD": the latest date the picker allows. */
  today: string;
  /** Opens this gig's sheet on arrival (Add proof on the act's own profile links here). */
  openGigId?: string;
  /** Stories pass a fake town search. */
  searchTowns?: (query: string, signal?: AbortSignal) => Promise<CitySuggestion[]>;
  /** Hides the field label (onboarding puts it in the step's title). */
  bare?: boolean;
};

// Past gigs with proof (decisions 28 Nov and 6 Dec 2026), in the profile editor (L'essentiel) and
// onboarding's optional step. A row per gig: venue, town and date, where its proof stands, and Add
// proof while it needs one. The row opens a sheet to change it; each gig saves on its own (Save),
// not with the editor's autosave, since a proof upload can take a while.
export function PastGigsEditor({ copy: c, lang, gigs: initial, onSave, onRemove, today, openGigId, searchTowns, bare }: PastGigsEditorProps) {
  const [gigs, setGigs] = useState(initial);
  const [open, setOpen] = useState<{ gig?: PastGig; focusProof?: boolean } | null>(() => {
    const gig = openGigId ? initial.find((g) => g.id === openGigId) : undefined;
    return gig ? { gig, focusProof: true } : null;
  });

  const list = (
    <div className="flex flex-col gap-sm">
      {gigs.length ? (
        <ListCard aria-label={c.label}>
          {gigs.map((gig) => (
            // Side by side when the row has room; on a phone, Add proof goes under the gig so the
            // badge keeps its place (round 2026-12-06-2, Mía's note).
            <li key={gig.id} className="@container">
              <div className="flex flex-col @md:flex-row @md:items-center @md:gap-sm">
              <button
                type="button"
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-sm px-inset-md py-3 text-left outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset",
                  needsProof(gig) && "@md:pr-0",
                )}
                onClick={() => setOpen({ gig })}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-body font-title">{gig.venueName}</span>
                  <span className={cn("text-caption", gig.town && gig.playedOn ? "text-muted-foreground" : "text-warning")}>{pastGigLine(gig, lang, c.noDate)}</span>
                  {gig.status === "rejected" && gig.reason ? <span className="text-caption text-muted-foreground">{gig.reason}</span> : null}
                </span>
                <StatusBadge group="pastGig" status={gig.status} lang={lang} className="shrink-0" />
                {needsProof(gig) ? null : <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
              </button>
              {needsProof(gig) ? (
                <Button size="sm" variant="outline" className="mb-3 ml-inset-md w-fit shrink-0 @md:mr-inset-md @md:mb-0 @md:ml-0" onClick={() => setOpen({ gig, focusProof: true })}>
                  <PaperclipIcon aria-hidden />
                  <span className="sr-only">{gig.venueName}: </span>
                  {c.addProof}
                </Button>
              ) : null}
              </div>
            </li>
          ))}
        </ListCard>
      ) : (
        <p className="rounded-card bg-card px-inset-md py-3 text-body text-muted-foreground">{c.empty}</p>
      )}
      <Button variant="outline" className="w-fit" onClick={() => setOpen({})} disabled={gigs.length >= PAST_GIGS_MAX}>
        <PlusIcon aria-hidden />
        {c.add}
      </Button>
    </div>
  );

  return (
    <>
      {bare ? (
        list
      ) : (
        <Field label={c.label} group hint={c.hint}>
          {list}
        </Field>
      )}
      <PastGigSheet
        key={open ? (open.gig?.id ?? "new") : "closed"}
        copy={c}
        open={!!open}
        gig={open?.gig}
        focusProof={open?.focusProof}
        today={today}
        searchTowns={searchTowns}
        onOpenChange={(next) => !next && setOpen(null)}
        onSave={async (draft) => {
          const saved = await onSave(draft);
          setGigs((now) => (now.some((g) => g.id === saved.id) ? now.map((g) => (g.id === saved.id ? saved : g)) : [...now, saved]));
          setOpen(null);
        }}
        onRemove={async (id) => {
          await onRemove(id);
          setGigs((now) => now.filter((g) => g.id !== id));
          setOpen(null);
        }}
      />
    </>
  );
}

type PastGigSheetProps = {
  copy: PastGigsCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gig?: PastGig;
  focusProof?: boolean;
  today: string;
  searchTowns?: PastGigsEditorProps["searchTowns"];
  onSave: (draft: PastGigDraft) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
};

/** Add or change one gig: venue, town, date, and its proof (a file or a link). */
export function PastGigSheet({ copy: c, open, onOpenChange, gig, focusProof, today, searchTowns, onSave, onRemove }: PastGigSheetProps) {
  const s = c.sheet;
  const [venueName, setVenueName] = useState(gig?.venueName ?? "");
  const [town, setTown] = useState(gig?.town ?? "");
  const [playedOn, setPlayedOn] = useState(gig?.playedOn ?? "");
  // The proof as it will be saved: the saved one, a new file or link, or none.
  const [file, setFile] = useState<File | undefined>();
  const [url, setUrl] = useState(gig?.proof?.kind === "link" ? gig.proof.url : "");
  const [keptFile, setKeptFile] = useState(gig?.proof?.kind === "file" ? gig.proof.name : undefined);
  const [fileError, setFileError] = useState<string | undefined>();
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (open && focusProof) requestAnimationFrame(() => document.getElementById("past-gig-proof")?.scrollIntoView({ block: "center" }));
  }, [open, focusProof]);

  const venueError = tried && !venueName.trim() ? s.venueRequired : undefined;
  const dateError = playedOn && playedOn > today ? s.dateFuture : undefined;
  const linkError = url.trim() && !/^https:\/\/\S+$/i.test(url.trim()) ? s.linkInvalid : undefined;
  const hasProof = !!(file || keptFile || url.trim());
  const proofError = tried && hasProof && (!town.trim() || !playedOn) ? s.proofNeedsTownDate : undefined;

  async function save() {
    setTried(true);
    if (!venueName.trim() || dateError || linkError || (hasProof && (!town.trim() || !playedOn))) return;
    const before = gig?.proof;
    let proof: PastGigDraft["proof"];
    if (file) proof = { file };
    else if (url.trim()) proof = before?.kind === "link" && before.url === url.trim() ? undefined : { url: url.trim() };
    else if (keptFile) proof = undefined;
    else proof = before ? null : undefined;
    setBusy("save");
    setFailed(false);
    try {
      await onSave({ id: gig?.id, venueName: venueName.trim(), town: town.trim(), playedOn, proof });
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!gig) return;
    setBusy("remove");
    setFailed(false);
    try {
      await onRemove(gig.id);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }

  const fileName = file?.name ?? keptFile;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-inset-lg">
          <SheetTitle className="text-title-sm font-title">{gig ? s.editTitle : s.addTitle}</SheetTitle>
          <SheetDescription className="text-label">{s.intro}</SheetDescription>
        </SheetHeader>

        <form
          id="past-gig-form"
          className="flex flex-1 flex-col gap-md overflow-y-auto p-inset-lg"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <Field label={s.venue} htmlFor="past-gig-venue" error={venueError}>
            <Input
              id="past-gig-venue"
              maxLength={120}
              placeholder={s.venuePlaceholder}
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              aria-invalid={!!venueError}
              aria-describedby={fieldIds("past-gig-venue").message}
            />
          </Field>
          <Field label={s.town} htmlFor="past-gig-town">
            <CityField id="past-gig-town" value={{ name: town }} onChange={(next) => setTown(next.name.slice(0, 120))} listLabel={s.town} search={searchTowns} />
          </Field>
          <Field label={s.date} htmlFor="past-gig-date" error={dateError} className="max-w-56">
            <Input id="past-gig-date" type="date" min="1950-01-01" max={today} value={playedOn} onChange={(e) => setPlayedOn(e.target.value)} aria-invalid={!!dateError} aria-describedby={fieldIds("past-gig-date").message} />
          </Field>

          <fieldset id="past-gig-proof" className="flex min-w-0 flex-col gap-sm border-t pt-md">
            <legend className="float-left mb-sm text-label font-title">
              {s.proofTitle} <span className="font-normal text-muted-foreground">({s.proofOptional})</span>
            </legend>
            <p className="clear-left text-caption text-muted-foreground">{s.proofHint}</p>
            <label className="flex cursor-pointer items-start gap-sm rounded-card border border-dashed p-inset-md hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
              <FileUpIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-body font-title">{fileName ? fill(s.replace, { name: fileName }) : s.upload}</span>
                <span className="text-label text-muted-foreground">{s.uploadHint}</span>
              </span>
              <input
                type="file"
                accept={PROOF_TYPES.join(",")}
                className="sr-only"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (!picked) return;
                  if (!PROOF_TYPES.includes(picked.type) || picked.size > PROOF_MAX_BYTES) return setFileError(s.fileTooBig);
                  setFileError(undefined);
                  setFile(picked);
                  setUrl("");
                }}
              />
            </label>
            {fileError ? (
              <p role="alert" className="text-caption text-error">
                {fileError}
              </p>
            ) : null}
            <p className="text-caption text-muted-foreground">{s.or}</p>
            <Field label={s.link} htmlFor="past-gig-link" error={linkError}>
              <Input
                id="past-gig-link"
                type="url"
                inputMode="url"
                maxLength={500}
                placeholder={s.linkPlaceholder}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (e.target.value) {
                    setFile(undefined);
                    setKeptFile(undefined);
                  }
                }}
                aria-invalid={!!linkError}
                aria-describedby={fieldIds("past-gig-link").message}
              />
            </Field>
            {hasProof ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-fit px-0 text-muted-foreground"
                onClick={() => {
                  setFile(undefined);
                  setKeptFile(undefined);
                  setUrl("");
                }}
              >
                {s.removeProof}
              </Button>
            ) : null}
            {proofError ? (
              <p role="alert" className="text-caption text-error">
                {proofError}
              </p>
            ) : null}
          </fieldset>
        </form>

        <SheetFooter className="flex-row flex-wrap items-center justify-between gap-sm border-t p-inset-lg">
          {gig ? (
            <Button variant="ghost" className="text-error" onClick={remove} disabled={!!busy}>
              <Trash2Icon aria-hidden />
              {s.remove}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-sm">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={!!busy}>
              {s.cancel}
            </Button>
            <Button type="submit" form="past-gig-form" disabled={!!busy}>
              {busy === "save" ? s.saving : s.save}
            </Button>
          </div>
          {failed ? (
            <p role="alert" className="w-full text-caption text-error">
              {s.saveFailed}
            </p>
          ) : null}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
