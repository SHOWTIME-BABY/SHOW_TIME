"use client";

import { PastGigsEditor, type PastGigDraft } from "@/components/artist-profile/past-gigs-editor";
import type { PastGig } from "@/components/artist-app/types";

/** What the database would answer: the status follows the proof (past_gigs trigger). Nothing is saved. */
export async function fakeSavePastGig(draft: PastGigDraft, before?: PastGig): Promise<PastGig> {
  const proof: PastGig["proof"] =
    draft.proof === null ? undefined : draft.proof === undefined ? before?.proof : "file" in draft.proof ? { kind: "file", name: draft.proof.file.name } : { kind: "link", url: draft.proof.url };
  const same = before && before.venueName === draft.venueName && before.town === (draft.town || undefined) && before.playedOn === (draft.playedOn || undefined) && draft.proof === undefined;
  return {
    id: draft.id ?? crypto.randomUUID(),
    venueName: draft.venueName,
    town: draft.town || undefined,
    playedOn: draft.playedOn || undefined,
    proof,
    status: same && before ? before.status : proof ? "to_check" : "waiting_for_proof",
    reason: same ? before?.reason : undefined,
  };
}

/** PastGigsEditor on sample data, for the sample screens and stories. */
export function PastGigsSample(props: Omit<React.ComponentProps<typeof PastGigsEditor>, "onSave" | "onRemove">) {
  return <PastGigsEditor {...props} onSave={(draft) => fakeSavePastGig(draft, props.gigs.find((g) => g.id === draft.id))} onRemove={async () => {}} />;
}
