"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import { PostCallForm, type NewCall } from "@/components/post-call/post-call-form";
import { CancelCallDialog } from "@/components/showtime/cancel-call-dialog";
import { Button } from "@/components/ui/button";
import type { VenueCalendarCopy } from "@/i18n/app/venue-calendar";
import { cancelCall, editCall, postCalls, saveContact, type CallResult } from "../../call-actions";

type Props = Omit<React.ComponentProps<typeof PostCallForm>, "onPublish" | "saving" | "saveError" | "footer"> & {
  /** Where to go once saved (the Calendar, on the night just posted). */
  doneHref: string;
  /** Editing: the Call's id, how many acts applied, and the Cancel dialog's copy. */
  edit?: { id: string; applicants: number; name: string; cancelCopy: VenueCalendarCopy["cancelDialog"]; cancelLabel: string };
};

// Post a Call (or edit one) saving to the test project.
export function PostCallLive({ doneHref, edit, ...props }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const t = props.copy;
  const day = (d: string) => format(parseISO(d), "EEE d MMM", { locale: props.lang === "fr" ? fr : enGB });

  async function publish(calls: NewCall[], venue: { load_in_notes: string | null }) {
    setSaving(true);
    setError(undefined);
    const result: CallResult = await (edit ? editCall(edit.id, calls[0], venue) : postCalls(calls, venue)).catch(() => ({ ok: false, error: "failed" }) as const);
    if (result.ok) {
      router.push(`${doneHref}?date=${calls[0].date}`);
      router.refresh();
      return;
    }
    setSaving(false);
    setError(result.error === "taken" ? t.errors.taken.replace("{dates}", new Intl.ListFormat(props.lang).format((result.dates?.length ? result.dates : calls.map((c) => c.date)).map(day))) : t.errors.failed);
  }

  return (
    <PostCallForm
      {...props}
      saving={saving}
      saveError={error}
      onPublish={publish}
      onSaveContact={saveContact}
      footer={
        edit ? (
          <CancelCallDialog
            copy={edit.cancelCopy}
            name={edit.name}
            applicants={edit.applicants}
            trigger={
              <Button variant="ghost" className="w-full text-destructive hover:text-destructive">
                {edit.cancelLabel}
              </Button>
            }
            onConfirm={async () => {
              const result = await cancelCall(edit.id);
              if (result.ok) {
                router.push(doneHref);
                router.refresh();
              }
              return result.ok;
            }}
          />
        ) : undefined
      }
    />
  );
}
