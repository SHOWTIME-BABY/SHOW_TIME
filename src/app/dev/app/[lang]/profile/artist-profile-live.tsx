"use client";

import { useRef } from "react";
import { ArtistProfileEditor, type ArtistProfileValues } from "@/components/artist-profile/artist-profile-editor";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { saveArtistGenres, saveArtistLineup, saveArtistPhotos, saveArtistProfile, saveArtistRider } from "../../actions";
import { changed } from "./changed";

type Props = Omit<React.ComponentProps<typeof ArtistProfileEditor>, "onChange" | "saveState" | "saveMode" | "onSave"> & { artistId: string };

// The act's profile editor saving to the test project with a Save button per section. Each part sends
// only when it changed: the act's fields, genres, lineup with each member's needs, photos and the rider (both
// uploaded from the browser, to artist-photos/<artist id>/ and riders/<artist id>/rider.pdf).
export function ArtistProfileLive({ artistId, ...props }: Props) {
  const uploaded = useRef(new Map<string, string>());

  async function uploadPhoto(file: File, preview: string) {
    const known = uploaded.current.get(preview);
    if (known) return known;
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${artistId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabaseBrowser().storage.from("artist-photos").upload(path, file, { contentType: file.type });
    if (error) throw error;
    uploaded.current.set(preview, path);
    return path;
  }

  // Save (per section, decision 7 Dec 2026): next is the last saved values with that section's
  // changes, so only the parts that changed are sent.
  async function save(next: ArtistProfileValues, last: ArtistProfileValues) {
    const fields = (v: ArtistProfileValues) => ({
      name: v.name,
      city: v.city,
      cityPosition: v.cityPosition,
      bio: v.bio,
      usualAudience: v.usualAudience,
      links: v.links,
      socials: v.socials,
    });
    if (changed(fields(next), fields(last))) await saveArtistProfile(fields(next));
    if (changed(next.genres, last.genres)) await saveArtistGenres(next.genres);
    if (changed([next.members, next.needs], [last.members, last.needs])) await saveArtistLineup(next.members, next.needs);

    if (changed(next.photos.map((p) => p.src), last.photos.map((p) => p.src))) {
      const paths = [];
      for (const photo of next.photos) paths.push(photo.file ? await uploadPhoto(photo.file, photo.src) : photo.id);
      await saveArtistPhotos(paths);
    }

    if (next.riderFile && next.riderFile !== last.riderFile) {
      const { error } = await supabaseBrowser().storage.from("riders").upload(`${artistId}/rider.pdf`, next.riderFile, { upsert: true, contentType: "application/pdf" });
      if (error) throw error;
      await saveArtistRider();
    }
  }

  return <ArtistProfileEditor {...props} onSave={save} />;
}
