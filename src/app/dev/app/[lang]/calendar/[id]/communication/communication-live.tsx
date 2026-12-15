"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CommunicationPanel } from "@/components/venue-gig/gig-overview";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { askForKit, removePoster, setActPoster, setPoster, setPosterPerAct, setPostersVenueOnly, type BookingResult } from "../../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof CommunicationPanel>, "onPerActChange" | "onVenueOnlyChange" | "onPosterChange" | "onPosterRemove" | "onActPosterRemove" | "onActPosterChange" | "onRequestKit" | "bare"> & {
  callId: string;
  /** Lineup row id → application id, to ask an act for its kit in its conversation. */
  actApplications: Record<string, string>;
};

/** A file name safe for the posters bucket: posters/<Call id>/<time>-<name>. */
const pathFor = (callId: string, file: File) => `${callId}/${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+/, "").slice(-80) || "poster"}`;

// « Communication » saved on the test project: the night's poster or one per act (sent from the
// browser to the private posters bucket, then recorded), the per-act switch, and asking an act for its kit.
export function CommunicationLive({ callId, actApplications, ...props }: Props) {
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
  }

  async function upload(file: File, save: (path: string) => Promise<BookingResult>): Promise<BookingResult> {
    const supabase = supabaseBrowser();
    if (!supabase) return { ok: false, error: "failed" };
    const path = pathFor(callId, file);
    const { error } = await supabase.storage.from("posters").upload(path, file, { contentType: file.type });
    if (error) {
      console.error("[booking] upload the poster:", error.message);
      return { ok: false, error: "failed" };
    }
    return save(path);
  }

  return (
    <>
      {error ? (
        <Notice tone="warning" role="alert">
          {error}
        </Notice>
      ) : null}
      <CommunicationPanel
        key={round}
        {...props}
        bare
        onPerActChange={(on) => void run(() => setPosterPerAct(callId, on))}
        onPosterRemove={() => void run(() => removePoster(callId))}
        onActPosterRemove={(actId) => void run(() => removePoster(callId, actId))}
        onVenueOnlyChange={(on) => void run(() => setPostersVenueOnly(callId, on))}
        onPosterChange={(file) => void run(() => upload(file, (path) => setPoster(callId, path)))}
        onActPosterChange={(actId, file) => void run(() => upload(file, (path) => setActPoster(callId, actId, path)))}
        onRequestKit={(actId, message) => {
          const app = actApplications[actId];
          if (app) void run(() => askForKit(app, message));
        }}
      />
    </>
  );
}
