"use client";

import { useState } from "react";
import { PostCallForm, type NewCall, type VenueContact } from "@/components/post-call/post-call-form";
import type { GenreOption } from "@/components/showtime/genre-select";
import type { Locale } from "@/i18n/config";
import type { PostCallCopy } from "@/i18n/app/venue-app";

type Props = {
  copy: PostCallCopy;
  lang: Locale;
  today: string;
  genres: GenreOption[];
  existingCallDates: string[];
  initialDates?: string[];
  backline: string;
  contacts: VenueContact[];
  loadInNotes?: string;
};

// Dev-only stand-in for saving: shows the rows Publish would insert.
export function PostCallPreview(props: Props) {
  const [sent, setSent] = useState<{ calls: NewCall[]; venue: { load_in_notes: string | null } } | null>(null);

  return (
    <>
      <PostCallForm
        {...props}
        popularGenres={["rock", "indie", "folk", "electronic", "jazz", "hip-hop", "metal"]}
        venue={{ name: "La Dame de Canton", coverSrc: "/photos/bass-in-the-haze.jpg" }}
        editBacklineHref={`/dev/venue-onboarding/${props.lang}/stage`}
        closeHref={`/dev/calendar/${props.lang}`}
        onPublish={(calls, venue) => setSent({ calls, venue })}
      />
      {sent && (
        <pre className="mx-inset-md mb-10 overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground lg:mx-10">
          {`Would insert ${sent.calls.length} availabilities and update the venue profile (dev):\n${JSON.stringify(sent, null, 2)}`}
        </pre>
      )}
    </>
  );
}
