"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CallPage } from "@/components/artist-app/call-page";
import { bookingCopy } from "@/i18n/app/booking";
import { followVenue } from "../../../actions";
import { applyToCall, withdrawApplication } from "../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof CallPage>, "onFollow" | "onApply" | "onWithdraw" | "error"> & {
  venueId?: string;
  /** The act's application to this Call, for Withdraw. */
  applicationId?: string;
  /** Only an act follows a venue. */
  canFollow: boolean;
};

// The artist Call page on the test project: Follow, Apply (with who's coming and the night's
// needs) and Withdraw. The page shows the act's new state at once; if the database refuses it
// (the night closed meanwhile, a lost connection), it says why and shows the night as it is.
export function CallPageLive({ venueId, applicationId, canFollow, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  // Bumped when a step is refused, so the page drops what it showed and starts again from the server.
  const [round, setRound] = useState(0);
  const errors = bookingCopy(props.lang).errors;

  async function run(step: Promise<{ ok: boolean; error?: keyof typeof errors }>) {
    setError(undefined);
    const result = await step.catch(() => ({ ok: false as const, error: "failed" as const }));
    if (!result.ok) {
      setError(errors[result.error ?? "failed"]);
      setRound((r) => r + 1);
    }
    // Either way, read the night again: the new application id, or the state it's really in.
    router.refresh();
  }

  return (
    <CallPage
      // A new application (or a refused one) comes back from the server: start from it.
      key={`${props.application?.status ?? "none"}-${applicationId ?? ""}-${round}`}
      {...props}
      error={error}
      onFollow={(following) => {
        if (canFollow && venueId) followVenue(venueId, following).catch((e) => console.error(e));
      }}
      onApply={(application) => void run(applyToCall(application))}
      onWithdraw={() => {
        if (applicationId) void run(withdrawApplication(applicationId));
      }}
    />
  );
}
