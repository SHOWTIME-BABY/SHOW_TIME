"use client";

import type { ProfileSaveCopy } from "@/i18n/app/profile-save";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SaveActionsProps = {
  copy: ProfileSaveCopy;
  /**
   * section: Cancel / Save at the bottom of the open section's card, there all the time and active
   * only when that section changed. bar: a bar stuck to the bottom of the screen, shown only while
   * something is unsaved, saving every changed section at once.
   */
  layout: "section" | "bar";
  /** Something to save: the buttons are active (section), the bar shows (bar). */
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onCancel: () => void;
  /** Layout only: in a bar, the bottom offset above a phone tab bar ("max-md:bottom-20"). */
  className?: string;
};

// Saving a profile editor with a button (review round 2026-12-07 round 1). Section: like a form's
// own footer (benchmark venues.md §1, Airtasker's footer under each section). Bar: OpenSea's
// primary in a bar at the bottom of the page, shown only while there's something to save.
export function SaveActions({ copy: t, layout, dirty, saving = false, onSave, onCancel, className }: SaveActionsProps) {
  const buttons = (
    <div className="flex shrink-0 gap-sm">
      <Button variant="ghost" onClick={onCancel} disabled={!dirty || saving}>
        {t.cancel}
      </Button>
      <Button onClick={onSave} disabled={!dirty || saving}>
        {saving ? t.saving : t.save}
      </Button>
    </div>
  );

  if (layout === "section")
    return <div className={cn("mt-lg flex justify-end border-t pt-inset-md", className)}>{buttons}</div>;

  if (!dirty && !saving) return null;
  return (
    <div role="region" aria-label={t.unsaved} className={cn("sticky bottom-0 z-10 pb-inset-md", className)}>
      <div className="flex flex-wrap items-center justify-between gap-sm rounded-card border bg-card p-3 pl-inset-md shadow-md">
        <p className="flex items-center gap-sm text-label">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
          {t.unsaved}
        </p>
        {buttons}
      </div>
    </div>
  );
}
