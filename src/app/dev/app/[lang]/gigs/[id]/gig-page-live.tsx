"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GigPage } from "@/components/artist-app/gig-page";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { addCallPoster, removeMyPoster, dropOut, recommendAct } from "../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof GigPage>, "onDropOut" | "onRecommend" | "onPosterUpload" | "onPosterRemove"> & { callId: string };

// The act's Gig page with Drop out and Recommend saved on the test project. A refused step says
// why, and the page shows the night as it really is.
export function GigPageLive({ callId, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const errors = bookingCopy(props.lang).errors;

  async function run(step: Promise<{ ok: boolean; error?: keyof typeof errors }>, refresh: boolean) {
    setError(undefined);
    const result = await step.catch(() => ({ ok: false as const, error: "failed" as const }));
    if (!result.ok) {
      setError(errors[result.error ?? "failed"]);
      setRound((r) => r + 1);
    }
    if (refresh || !result.ok) router.refresh();
  }

  return (
    <>
      {error ? (
        <div className="mx-auto w-full max-w-2xl px-inset-md pt-inset-md">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <GigPage
        key={round}
        {...props}
        // After dropping out, the page keeps showing what happened (it isn't the act's gig any more).
        onDropOut={(drop) => void run(dropOut(drop), false)}
        onRecommend={(artistId) => void run(recommendAct(callId, artistId), false)}
        // The poster goes from the browser to posters/<Call id>/ (too big for a Server Action), then
        // is recorded on the Date; the access rules allow it only while the Date has none.
        onPosterRemove={() => void run(removeMyPoster(callId), true)}
        onPosterUpload={(file) =>
          void run(
            (async () => {
              const supabase = supabaseBrowser();
              if (!supabase) return { ok: false, error: "failed" as const };
              const path = `${callId}/${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[.-]+/, "").slice(-80) || "poster"}`;
              const { error } = await supabase.storage.from("posters").upload(path, file, { contentType: file.type });
              if (error) return { ok: false, error: "failed" as const };
              return addCallPoster(callId, path);
            })(),
            true,
          )
        }
      />
    </>
  );
}
