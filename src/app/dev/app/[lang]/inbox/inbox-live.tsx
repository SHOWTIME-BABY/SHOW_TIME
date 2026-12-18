"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArtistInbox } from "@/components/artist-app/artist-inbox";
import { Notice } from "@/components/showtime/notice";
import { messagesCopy, type MessageError } from "@/i18n/app/messages";
import { bookingCopy } from "@/i18n/app/booking";
import { markGroupRead, markThreadRead, sendGroupMessage, sendMessage } from "../../messages-actions";
import { confirmMySide } from "../../booking-actions";

type Props = Omit<React.ComponentProps<typeof ArtistInbox>, "onSend" | "onSendGroup" | "onConfirm"> & {
  /** Group chat id → its Call. */
  groupCalls: Record<string, string>;
};

// The act's Messages with sending, Confirm availability and read markers saved on the test
// project. A message shows as sent at once; a refused one says why and the screen reloads what's saved.
export function InboxLive({ groupCalls, ...props }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [round, setRound] = useState(0);
  const { selectedId, lang } = props;

  // Opening a conversation reads it: the venue sees "Seen", the dot goes. With none chosen, desktop
  // shows the newest thread beside the list (phones show the list alone).
  const newest = props.threads
    .filter((x) => x.messages.length)
    .sort((a, b) => b.messages.at(-1)!.at.localeCompare(a.messages.at(-1)!.at))[0]?.application.id;
  const shown = selectedId ?? newest;
  useEffect(() => {
    if (!shown || (!selectedId && !window.matchMedia("(min-width: 768px)").matches)) return;
    void (groupCalls[shown] ? markGroupRead(groupCalls[shown]) : markThreadRead(shown));
  }, [shown, selectedId, groupCalls]);

  async function run(step: Promise<{ ok: boolean; error?: string }>, message: (e: string) => string, refresh = false) {
    setError(undefined);
    const result = await step.catch(() => ({ ok: false, error: "failed" }));
    if (!result.ok) {
      setError(message(result.error ?? "failed"));
      setRound((r) => r + 1);
    }
    if (refresh || !result.ok) router.refresh();
  }
  const t = messagesCopy(lang);
  const messageError = (e: string) => t.errors[(e as MessageError) in t.errors ? (e as MessageError) : "failed"];
  const errors = bookingCopy(lang).errors;
  const bookingError = (e: string) => errors[(e as keyof typeof errors) in errors ? (e as keyof typeof errors) : "failed"];

  return (
    <>
      {error ? (
        <div className="px-inset-md pt-inset-md md:px-inset-lg">
          <Notice tone="warning" role="alert">
            {error}
          </Notice>
        </div>
      ) : null}
      <ArtistInbox
        key={round}
        {...props}
        onSend={(applicationId, body) => void run(sendMessage(applicationId, body), messageError)}
        onSendGroup={(groupId, body) => void run(groupCalls[groupId] ? sendGroupMessage(groupCalls[groupId], body) : Promise.resolve({ ok: false, error: "failed" }), messageError)}
        onConfirm={(applicationId) => void run(confirmMySide(applicationId), bookingError, true)}
      />
    </>
  );
}
