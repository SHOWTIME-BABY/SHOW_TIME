"use client";

import { useState, type ReactNode } from "react";
import { CalendarXIcon } from "lucide-react";
import type { VenueCalendarCopy } from "@/i18n/app/venue-calendar";
import { plural } from "@/i18n/app/venue-app";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type CancelCallDialogProps = {
  copy: VenueCalendarCopy["cancelDialog"];
  /** The night, as the venue knows it: "Indie concert · Tue 15 Dec". */
  name: string;
  /** Acts whose application is still live (pending, shortlisted, confirmed): they're told. */
  applicants: number;
  /** Cancels the Call; resolves false when it couldn't. The dialog closes once it worked. */
  onConfirm: () => Promise<boolean>;
  /** The button that opens it. Omit and pass open / onOpenChange to open it from a menu item. */
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

// Cancelling a night (decisions 18 Nov and 26 Nov 2026): it can't be undone, so the venue sees
// which night and who is told before the red button. Cancelled Calls leave the month view and the
// artists' feed; they stay under Cancelled in the List.
export function CancelCallDialog({ copy: t, name, applicants, onConfirm, trigger, ...props }: CancelCallDialogProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = props.open ?? ownOpen;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  function setOpen(next: boolean) {
    if (busy) return;
    if (!next) setFailed(false);
    setOwnOpen(next);
    props.onOpenChange?.(next);
  }

  async function confirm() {
    setBusy(true);
    setFailed(false);
    const done = await onConfirm().catch(() => false);
    setBusy(false);
    if (done) {
      setOwnOpen(false);
      props.onOpenChange?.(false);
    } else setFailed(true);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent className="gap-lg sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t.title.replace("{name}", name)}</DialogTitle>
          <DialogDescription>{t.body}</DialogDescription>
        </DialogHeader>
        <p className="flex items-center gap-sm rounded-md bg-secondary px-3 py-2.5 text-label">
          <CalendarXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
          {applicants ? plural(t.told, applicants) : t.told.none}
        </p>
        {failed ? (
          <p role="alert" className="text-caption text-error">
            {t.failed}
          </p>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>
              {t.keep}
            </Button>
          </DialogClose>
          <Button variant="destructive" onClick={confirm} disabled={busy}>
            {busy ? t.cancelling : t.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
