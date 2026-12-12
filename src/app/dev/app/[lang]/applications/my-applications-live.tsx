"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MyApplications } from "@/components/artist-app/my-applications";
import { Notice } from "@/components/showtime/notice";
import { bookingCopy } from "@/i18n/app/booking";
import { confirmMySide } from "../../booking-actions";

type Props = Omit<React.ComponentProps<typeof MyApplications>, "onConfirm">;

// The act's Applications with Confirm availability saved on the test project. The list moves at
// once (a gig both sides said yes to goes to Confirmed); a refused step says why and the list is
// rebuilt from the server.
export function MyApplicationsLive(props: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const errors = bookingCopy(props.lang).errors;

  return (
    <>
      {error ? (
        <div className="mx-auto w-full max-w-3xl px-inset-md pt-inset-md md:px-inset-lg">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <MyApplications
        key={`${round}-${props.applications.map((a) => `${a.id}:${a.status}:${a.artistConfirmed}`).join()}`}
        {...props}
        onConfirm={async (application) => {
          setError(undefined);
          const result = await confirmMySide(application.id).catch(() => ({ ok: false as const, error: "failed" as const }));
          // The list already shows the new state; after a refusal it's rebuilt from the server's.
          if (!result.ok) {
            setError(errors[result.error]);
            setRound((r) => r + 1);
            router.refresh();
          }
        }}
      />
    </>
  );
}
