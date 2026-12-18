"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ReviewApplicants } from "@/components/applicants/review-applicants";
import type { ReviewApplication } from "@/components/applicants/types";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { reviewRecommendation, decide, setActsWanted, type BookingResult } from "../../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof ReviewApplicants>, "onDecision" | "onRaiseActs" | "onRecommendation"> & { callId: string };

// Applicants with every decision saved on the test project. Decisions run one after the other (Raise
// to N before the Confirm it makes room for; an Undo after the decision it undoes). The screen
// moves at once; if the database refuses a step it says why and shows the applications as they are.
export function ReviewApplicantsLive({ callId, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  // Where each application stood before its last decision, for Undo and for Shortlist from Not selected.
  const before = useRef(new Map<string, Pick<ReviewApplication, "status" | "venueConfirmed">>(props.applications.map((a) => [a.id, a])));
  const errors = bookingCopy(props.lang).errors;
  // Fresh from the server (after a refresh): that's where each application stands.
  useEffect(() => {
    before.current = new Map(props.applications.map((a) => [a.id, a]));
  }, [props.applications]);

  function run(step: () => Promise<BookingResult>) {
    queue.current = queue.current.then(async () => {
      const result = await step().catch((): BookingResult => ({ ok: false, error: "failed" }));
      if (!result.ok) {
        setError(errors[result.error]);
        setRound((r) => r + 1);
        router.refresh();
      }
    });
  }

  return (
    <>
      {error ? (
        <div className="fixed inset-x-0 bottom-28 z-50 mx-auto w-fit max-w-[calc(100vw-2rem)]">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <ReviewApplicants
        // Rebuilt from what the server says after a refused step (the refresh brings it a moment later).
        key={`${round}-${props.applications.map((a) => `${a.id}:${a.status}:${a.venueConfirmed}:${a.artistConfirmed}`).join()}`}
        {...props}
        onDecision={(decision, application) => {
          setError(undefined);
          if (decision === "undo") {
            // `application` is where it goes back to.
            run(() => decide("undo", application.id, application));
          } else {
            const was = before.current.get(application.id) ?? application;
            run(() => decide(decision, application.id, was));
          }
          before.current.set(application.id, { status: application.status, venueConfirmed: application.venueConfirmed });
        }}
        onRaiseActs={(count) => run(() => setActsWanted(callId, count))}
        onRecommendation={(application, offer) => run(() => reviewRecommendation(application.id, offer))}
      />
    </>
  );
}
