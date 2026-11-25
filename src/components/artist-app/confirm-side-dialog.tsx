"use client";

import { ClockIcon, EuroIcon, MicIcon, UsersIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ArtistAppCopy } from "@/i18n/app/artist-app";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { fill, payAmount, shortDate, subtitle } from "./format";
import type { ArtistApplication } from "./types";

// "Confirm availability": what the act agrees to, and what happens next (joins now, or once the venue
// confirms too). Mirrors the venue's Confirm an act dialog, smaller.
export function ConfirmSideDialog({ copy, lang, application, onOpenChange, onConfirm }: { copy: ArtistAppCopy; lang: Locale; application: ArtistApplication; onOpenChange: (open: boolean) => void; onConfirm: () => void }) {
  const t = copy.applications.dialog;
  const call = application.call;
  const venue = call.venue.name;
  const pay = payAmount(call, lang);
  const performing =
    application.performingAs === "individual"
      ? copy.apply.solo
      : application.performingAs === "partial"
        ? `${copy.apply.partial} · ${application.people}`
        : fill(copy.apply.band, { n: application.people });
  const terms = [
    { icon: ClockIcon, text: [call.setLengthMinutes ? fill(t.set, { n: call.setLengthMinutes }) : null, call.loadIn ? fill(t.loadIn, { time: call.loadIn }) : null, fill(t.doors, { time: call.doors })].filter(Boolean).join(" · ") },
    { icon: EuroIcon, text: pay ? `${copy.feed.payTypes[call.payType]} · ${pay}` : copy.feed.payTypes[call.payType] },
    { icon: UsersIcon, text: performing },
    ...(call.perks.length ? [{ icon: MicIcon, text: call.perks.join(" · ") }] : []),
  ];

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="gap-lg sm:max-w-110">
        <div className="flex flex-col gap-2">
          <DialogTitle className="text-title-md font-title">{fill(t.title, { venue })}</DialogTitle>
          <DialogDescription className="text-label text-muted-foreground">
            {shortDate(call.date, lang)} · {subtitle(call)}
          </DialogDescription>
        </div>
        <ul className="flex flex-col gap-2 rounded-card bg-card p-3">
          {terms.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-2 text-label">
              <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {text}
            </li>
          ))}
        </ul>
        <p className="text-label text-muted-foreground">{fill(application.venueConfirmed ? t.joinsNow : t.waits, { venue })}</p>
        <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button variant="ghost">{t.cancel}</Button>
          </DialogClose>
          <Button onClick={onConfirm}>{t.confirm}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
