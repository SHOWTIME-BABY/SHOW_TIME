"use client";

import type { ProfileSaveCopy } from "@/i18n/app/profile-save";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type UnsavedChangesDialogProps = {
  copy: ProfileSaveCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The titles of the sections with unsaved changes ("Genres", "Photos"). */
  sections: string[];
  saving?: boolean;
  /** Saving failed: the dialog stays open and says so. */
  failed?: boolean;
  onSave: () => void;
  onDiscard: () => void;
};

// Asked before leaving changes unsaved: switching section, going back to the list on a phone,
// opening the profile (review round 2026-12-07 round 1). Closing it (Escape, outside) stays put.
export function UnsavedChangesDialog({ copy: t, open, onOpenChange, sections, saving = false, failed = false, onSave, onDiscard }: UnsavedChangesDialogProps) {
  const quoted = sections.map((s) => t.leave.quote.replace("{s}", s));
  const list = quoted.length > 1 ? `${quoted.slice(0, -1).join(", ")} ${t.leave.and} ${quoted.at(-1)}` : (quoted[0] ?? "");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-lg sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{t.leave.title}</DialogTitle>
          <DialogDescription>{t.leave.body.replace("{sections}", list)}</DialogDescription>
        </DialogHeader>
        {failed ? (
          <p role="alert" className="text-caption text-error">
            {t.failed}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onDiscard} disabled={saving}>
            {t.leave.discard}
          </Button>
          <Button onClick={onSave} disabled={saving}>
            {saving ? t.saving : t.leave.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
