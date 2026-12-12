"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GigPage } from "@/components/artist-app/gig-page";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { dropOut, recommendAct } from "../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof GigPage>, "onDropOut" | "onRecommend"> & { callId: string };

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
      />
    </>
  );
}
