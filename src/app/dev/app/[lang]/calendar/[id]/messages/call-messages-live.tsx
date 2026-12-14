"use client";

import { useEffect, useRef, useState } from "react";
import { Undo2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { GigMessages } from "@/components/venue-gig/gig-messages";
import { CONFIRM_HOLD_MS } from "@/components/applicants/review-applicants";
import { Button } from "@/components/ui/button";
import { applicantsCopy } from "@/i18n/app/applicants";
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
  // Confirming an act who already said yes is held a few seconds with Undo before it's sent, so
  // the act is never told by mistake (decision 14 Dec 2026, review round 2026-12-12-1, as in Applicants).
  const a = applicantsCopy(props.lang);
  const [held, setHeld] = useState<string>();
  const heldRef = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const confirmRef = useRef<(id: string) => void>(() => {});
  function sendHeld() {
    const h = heldRef.current;
    heldRef.current = null;
    setHeld(undefined);
    if (h) {
      clearTimeout(h.timer);
      confirmRef.current(h.id);
    }
  }
  // Leaving the tab sends a held confirm rather than losing it.
  useEffect(() => () => sendHeld(), []);

  useEffect(() => {
    confirmRef.current = (applicationId: string) => {
      const errors = bookingCopy(props.lang).errors;
      // Confirm from a thread is the venue's yes, as in Applicants. Saved: reopen this conversation as it now stands.
      void run(decide("confirm", applicationId, { status: "retained", venueConfirmed: false }), (e) => errors[(e as keyof typeof errors) in errors ? (e as keyof typeof errors) : "failed"]).then(
        (ok) => ok && router.replace(`?application=${applicationId}`),
      );
    };
  });
  function confirm(applicationId: string) {
    sendHeld(); // A confirm still held goes out before the next one.
    if (!actConfirmed.includes(applicationId)) return confirmRef.current(applicationId);
    const name = props.threads.find((t) => t.id === applicationId)?.act.name ?? "";
    heldRef.current = { id: applicationId, timer: setTimeout(sendHeld, CONFIRM_HOLD_MS) };
    setHeld(a.actions.moved.replace("{name}", name).replace("{stage}", a.stages.accepted));
  }
  function undoHeld() {
    if (heldRef.current) clearTimeout(heldRef.current.timer);
    heldRef.current = null;
    setHeld(undefined);
  }

  const messageError = (e: string) => t.errors[(e as MessageError) in t.errors ? (e as MessageError) : "failed"];

  return (
    <>
      {held ? (
        <div role="status" className="mx-inset-md mb-sm flex h-11 w-fit items-center gap-md rounded-card border bg-secondary pr-2 pl-4 text-label md:mx-inset-lg">
          {held}
          <Button variant="ghost" size="sm" onClick={undoHeld} className="text-primary hover:text-primary">
            <Undo2Icon aria-hidden />
            {a.actions.undo}
          </Button>
        </div>
      ) : null}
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
      />
    </>
  );
}
