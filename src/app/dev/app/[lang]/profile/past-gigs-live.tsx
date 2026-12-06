"use client";

import { PastGigsEditor, type PastGigDraft } from "@/components/artist-profile/past-gigs-editor";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { removePastGig, savePastGig } from "../../actions";

type Props = Omit<React.ComponentProps<typeof PastGigsEditor>, "onSave" | "onRemove"> & { artistId: string };

// Past gigs saved to the test project, one gig at a time. A proof file goes from the browser to
// past-gig-proofs/<artist id>/<random>-<name> first (private bucket, the act's own folder), then
// the gig points at it; the server deletes a file the gig no longer uses.
export function PastGigsLive({ artistId, ...props }: Props) {
  async function save(draft: PastGigDraft) {
    let proof: { path: string } | { url: string } | null | undefined;
    if (draft.proof && "file" in draft.proof) {
      const file = draft.proof.file;
      const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "proof";
      const path = `${artistId}/${crypto.randomUUID()}-${name}`;
      const { error } = await supabaseBrowser().storage.from("past-gig-proofs").upload(path, file, { contentType: file.type });
      if (error) throw error;
      proof = { path };
    } else proof = draft.proof;
    return savePastGig({ id: draft.id, venueName: draft.venueName, town: draft.town, playedOn: draft.playedOn, proof });
  }

  return <PastGigsEditor {...props} onSave={save} onRemove={removePastGig} />;
}
