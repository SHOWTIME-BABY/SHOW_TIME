"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GigMessages } from "@/components/venue-gig/gig-messages";
import { Notice } from "@/components/showtime/notice";
import { messagesCopy, type MessageError } from "@/i18n/app/messages";
import { bookingCopy } from "@/i18n/app/booking";
import { markGroupRead, markThreadRead, sendGroupMessage, sendMessage } from "../../../../messages-actions";
import { decide } from "../../../../booking-actions";

type Props = Omit<React.ComponentProps<typeof GigMessages>, "onSend" | "onSendGroup" | "onConfirm" | "onOpen"> & {
  callId: string;
  /** Shortlisted acts that already said yes: confirming puts them on the bill. */
  actConfirmed: string[];
};

// The venue's Messages tab with sending, Confirm and read markers saved on the test project. The
// screen shows a message as sent at once; a refused one says why and the tab reloads what's saved.
export function CallMessagesLive({ callId, actConfirmed, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const t = messagesCopy(props.lang);

  // The conversation the page opened on is read: the one asked for (Applicants' "Message"), or on
  // desktop the newest, shown beside the list (phones show the list alone).
  const shown = props.selectedId ?? props.threads[0]?.id;
  useEffect(() => {
    if (props.selectedId || (shown && window.matchMedia("(min-width: 768px)").matches)) void markThreadRead(shown!);
  }, [props.selectedId, shown]);

  async function run(step: Promise<{ ok: boolean; error?: string }>, message: (e: string) => string) {
    setError(undefined);
    const result = await step.catch(() => ({ ok: false, error: "failed" }));
    if (!result.ok) {
      setError(message(result.error ?? "failed"));
      setRound((r) => r + 1);
      router.refresh();
    }
    return result.ok;
  }
  // Confirm from a thread is the venue's yes, as in Applicants (GigMessages holds the one that fills
  // a slot a few seconds first). Saved: reopen this conversation as it now stands.
  function confirm(applicationId: string) {
    const errors = bookingCopy(props.lang).errors;
    void run(decide("confirm", applicationId, { status: "retained", venueConfirmed: false }), (e) => errors[(e as keyof typeof errors) in errors ? (e as keyof typeof errors) : "failed"]).then(
      (ok) => ok && router.replace(`?application=${applicationId}`),
    );
  }

  const messageError = (e: string) => t.errors[(e as MessageError) in t.errors ? (e as MessageError) : "failed"];

  return (
    <>
      {error ? (
        <div className="px-inset-md pb-sm md:px-inset-lg">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <GigMessages
        key={round}
        {...props}
        onOpen={(id) => void (id === "group" ? markGroupRead(callId) : markThreadRead(id))}
        onSend={(applicationId, body) => void run(sendMessage(applicationId, body), messageError)}
        onSendGroup={(body) => void run(sendGroupMessage(callId, body), messageError)}
        onConfirm={confirm}
        holdConfirm={actConfirmed}
      />
    </>
  );
}
