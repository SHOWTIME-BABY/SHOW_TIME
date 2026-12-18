"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GigOverview } from "@/components/venue-gig/gig-overview";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { askForKit, decide, keepUsualTimes, setActsWanted, setPoster, setRunningOrder, setTimes, shareRunningOrder, type BookingResult } from "../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof GigOverview>, "onReorder" | "onSetTimes" | "onPosterChange" | "onRequestKit" | "onConfirmSuggestion" | "onGoWithFewer" | "onShareOrder" | "onRememberTimes"> & {
  callId: string;
  /** BookingArtist id → its application, for the act's thread. */
  actApplications: Record<string, string>;
  /** The shortlisted act the drop-out notice offers to confirm. */
  suggestionId?: string;
};

// The venue's Overview saved on the test project: the running order, the times, the poster (sent
// from the browser to the private posters bucket, under the Call's id), asking an act for its kit,
// and the drop-out notice's two ways forward. Steps run one after the other.
export function GigOverviewLive({ callId, actApplications, suggestionId, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const errors = bookingCopy(props.lang ?? "en").errors;

  async function run(step: () => Promise<BookingResult>) {
    setError(undefined);
    const result = await step().catch((): BookingResult => ({ ok: false, error: "failed" }));
    if (!result.ok) {
      setError(errors[result.error]);
      setRound((r) => r + 1);
    }
    router.refresh();
    return result.ok;
  }

  return (
    <>
      {error ? (
        <div className="px-inset-lg pt-lg">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <GigOverview
        // The times and running order come back from the server: start from them.
        key={`${round}-${props.gig.acts.map((a) => `${a.id}${a.soundcheck ?? ""}`).join()}-${props.gig.slots.map((s) => s.start).join()}`}
        {...props}
        onReorder={(ids) => void run(() => setRunningOrder(callId, ids))}
        onSetTimes={(times) => run(() => setTimes(callId, times))}
        onShareOrder={() => run(() => shareRunningOrder(callId))}
        onRememberTimes={() => void run(() => keepUsualTimes(callId))}
        onPosterChange={(file) =>
          void run(async () => {
            const supabase = supabaseBrowser();
            if (!supabase) return { ok: false, error: "failed" };
            const name = `${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+/, "").slice(-80) || "poster"}`;
            const path = `${callId}/${name}`;
            const { error } = await supabase.storage.from("posters").upload(path, file, { contentType: file.type });
            if (error) {
              console.error("[booking] upload the poster:", error.message);
              return { ok: false, error: "failed" };
            }
            return setPoster(callId, path);
          })
        }
        onRequestKit={(actId, message) => {
          const app = actApplications[actId];
          if (app) void run(() => askForKit(app, message));
        }}
        onConfirmSuggestion={() => {
          if (suggestionId) void run(() => decide("confirm", suggestionId, { status: "retained", venueConfirmed: false }));
        }}
        onGoWithFewer={() => void run(() => setActsWanted(callId, Math.max(1, props.gig.acts.length)))}
      />
    </>
  );
}
