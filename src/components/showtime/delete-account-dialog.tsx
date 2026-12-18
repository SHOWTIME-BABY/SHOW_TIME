"use client";

import { useId, useState, type ReactNode } from "react";
import { CalendarXIcon } from "lucide-react";
import type { SettingsCopy } from "@/i18n/app/settings";
import { format as fill } from "@/i18n/app/venue-onboarding";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export type AffectedNight = {
  id: string;
  /** "Indie concert · Tue 15 Sept" (venue) or "La Dame de Canton · Tue 15 Sept" (act). */
  name: string;
  /** Who is told: "2 confirmed acts are told it's cancelled". */
  impact: string;
};

type DeleteAccountDialogProps = {
  copy: SettingsCopy["deleteDialog"];
  side: "venue" | "artist";
  /** The venue's or the act's name, typed to confirm. */
  name: string;
  /** Upcoming Calls (venue) or gigs and open applications (act) that deleting changes. */
  affected: AffectedNight[];
  /** Opens the data download (Settings → Your data). */
  onDownload?: () => void;
  /** Runs prepare_account_deletion(), then the server deletes the account. */
  onConfirm: () => void;
  trigger: ReactNode;
};

// The last step before deleting an account (Wonder: Delete Account Dialog, approved 30 Nov 2026).
// Deleting cancels other people's nights, so the dialog lists them and who is told, offers the
// data download first, and asks for the venue's or act's name before the red button works.
export function DeleteAccountDialog({ copy, side, name, affected, onDownload, onConfirm, trigger }: DeleteAccountDialogProps) {
  const [typed, setTyped] = useState("");
  const inputId = useId();
  const listId = useId();
  const matches = typed.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase();
  const affectedTitle = affected.length === 0 ? copy.noneAffected : plural(side === "venue" ? copy.venueAffected : copy.artistAffected, affected.length);

  return (
    <Dialog onOpenChange={(open) => (open ? null : setTyped(""))}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="gap-lg sm:max-w-lg"
        // Focus the name field: typing it is the one thing to do here.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          document.getElementById(inputId)?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{fill(copy.title, { name })}</DialogTitle>
          <DialogDescription>{side === "venue" ? copy.venueBody : copy.artistBody}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <p id={listId} className="text-label font-title">{affectedTitle}</p>
          {affected.length ? (
            <ul aria-labelledby={listId} className="flex flex-col divide-y rounded-md bg-secondary">
              {affected.map((night) => (
                <li key={night.id} className="flex items-center gap-sm px-3 py-2.5">
                  <CalendarXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-label">{night.name}</span>
                    <span className="text-caption text-muted-foreground">{night.impact}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {onDownload ? (
            <p className="text-caption text-muted-foreground">
              {copy.copyFirst}{" "}
              <button type="button" onClick={onDownload} className="font-title text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {copy.download}
              </button>
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-label">
            {fill(copy.confirmLabel, { name })}
          </label>
          <Input id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
        </div>

        <DialogFooter>
          <Button variant="outline" size="lg" asChild>
            <DialogClose>{copy.keep}</DialogClose>
          </Button>
          <Button variant="destructive" size="lg" disabled={!matches} onClick={onConfirm}>
            {copy.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
