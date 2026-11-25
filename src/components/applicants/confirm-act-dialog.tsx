"use client";

import { AlertTriangleIcon, CheckIcon, ClockIcon, EuroIcon, MicIcon, SpeakerIcon } from "lucide-react";
import type { ApplicantsCopy } from "@/i18n/app/applicants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LineupSlots } from "@/components/showtime/lineup-slots";
import type { FitRow } from "./fit";
import type { ReviewApplication, ReviewCall } from "./types";

type ConfirmActDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: ReviewApplication;
  call: ReviewCall;
  copy: ApplicantsCopy;
  /** "Indie rock · Full band, 4 people", already formatted. */
  meta: string;
  /** Names of the acts already confirmed on this Call. */
  confirmedActs: string[];
  /** Other applications still in play, for the open slots: shortlisted and pending. */
  others: { shortlisted: number; pending: number };
  /** The equipment rows of "Fit with your Call". */
  equipment: FitRow[];
  /** raise: also add one act wanted, when every slot is already filled. */
  onConfirm: (options: { raise: boolean }) => void;
};

// Confirming one act (Wonder: Venue Desktop Confirm Act). Benchmark: Care.com shows the whole
// party and blocks over-booking inside the dialog with the fix. The left side says what both sides
// commit to; the right side shows the bill once this act is on it. If the artist already said yes,
// they join now; otherwise this offers them the slot (venue_confirmed) and they join once they do.
export function ConfirmActDialog({ open, onOpenChange, application, call, copy, meta, confirmedActs, others, equipment, onConfirm }: ConfirmActDialogProps) {
  const t = copy.confirm;
  const name = application.artist.name;
  const joins = application.artistConfirmed;
  const full = confirmedActs.length >= call.desiredArtistCount;
  const total = full ? confirmedActs.length + 1 : call.desiredArtistCount;
  const confirmedAfter = confirmedActs.length + (joins ? 1 : 0);
  const openSlots = Math.max(0, total - confirmedActs.length - 1);
  const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));

  const terms = [
    { icon: ClockIcon, text: call.setLengthMinutes ? fill(t.set, { n: call.setLengthMinutes }) : t.noSet },
    { icon: MicIcon, text: call.loadIn ? fill(t.times, { loadIn: call.loadIn, doors: call.doors }) : call.doors },
    ...equipment.map((row) => ({ icon: row.ok ? SpeakerIcon : AlertTriangleIcon, text: row.text, warn: !row.ok })),
    { icon: EuroIcon, text: call.pay },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-205 md:grid-cols-[1fr_18rem]">
        <div className="flex flex-col gap-lg p-inset-lg">
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-title-lg font-title">{fill(t.title, { name })}</DialogTitle>
            <DialogDescription className="text-label text-muted-foreground">{call.line}</DialogDescription>
          </div>

          <div className="flex items-center gap-sm rounded-card bg-card p-3">
            {application.artist.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={application.artist.photos[0]} alt="" className="size-12 shrink-0 rounded-sm object-cover" />
            ) : (
              <span aria-hidden className="size-12 shrink-0 rounded-sm bg-secondary" />
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-body font-title">{name}</span>
              <span className="truncate text-caption text-muted-foreground">{meta}</span>
            </span>
            {joins ? (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-status-application-accepted/16 px-2.5 py-1 text-caption font-title text-status-application-accepted">
                <CheckIcon aria-hidden className="size-3.5" />
                {t.theirSide}
              </span>
            ) : (
              <span className="shrink-0 rounded-full border px-2.5 py-1 text-caption text-muted-foreground">{t.waiting}</span>
            )}
          </div>

          <section aria-labelledby="confirm-terms" className="flex flex-col gap-sm">
            <h3 id="confirm-terms" className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
              {t.agree}
            </h3>
            <ul className="flex flex-col gap-sm">
              {terms.map((term) => (
                <li key={term.text} className="flex items-center gap-sm text-body">
                  <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-sm border", "warn" in term && term.warn ? "text-warning" : "text-muted-foreground")}>
                    <term.icon className="size-4" />
                  </span>
                  {term.text}
                </li>
              ))}
            </ul>
          </section>

          <p className="text-label text-muted-foreground">{joins ? t.joinNow : t.offer}</p>
        </div>

        <div className="flex flex-col gap-md border-t p-inset-lg md:border-t-0 md:border-l">
          <h3 className="text-body font-title">{t.bill}</h3>
          <LineupSlots
            className="items-start"
            total={total}
            confirmed={confirmedAfter}
            shortlisted={joins ? others.shortlisted : others.shortlisted + 1}
            label={fill(copy.header.slots, { confirmed: confirmedAfter, total })}
          />
          <ul className="flex flex-col gap-2">
            {confirmedActs.map((act) => (
              <BillCard key={act} name={act} line={t.confirmed} />
            ))}
            <BillCard name={name} line={joins ? t.adding : t.offering} current />
            {Array.from({ length: openSlots }, (_, i) => (
              <BillCard key={i} name={t.openSlot} line={i === 0 ? fill(t.openSlotLine, others) : undefined} open />
            ))}
          </ul>

          {full ? (
            <p role="alert" className="flex gap-2 rounded-card border border-warning/40 bg-warning/10 p-3 text-label">
              <AlertTriangleIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
              {fill(t.full, { n: call.desiredArtistCount, name })}
            </p>
          ) : null}

          <div className="mt-auto flex flex-col gap-2 pt-md">
            <Button size="lg" onClick={() => onConfirm({ raise: full })}>
              {full ? fill(t.raise, { n: total }) : fill(joins ? t.cta : t.ctaOffer, { name })}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" size="lg">
                {t.notYet}
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function BillCard({ name, line, current, open }: { name: string; line?: string; current?: boolean; open?: boolean }) {
  return (
    <li
      aria-current={current ? "true" : undefined}
      className={cn(
        "flex flex-col gap-0.5 rounded-card border p-3",
        current && "border-primary bg-primary/8",
        open && "border-dashed",
      )}
    >
      <span className={cn("text-label font-title", open && "text-muted-foreground")}>{name}</span>
      {line ? <span className={cn("text-caption", current || !open ? "text-primary" : "text-muted-foreground")}>{line}</span> : null}
    </li>
  );
}
