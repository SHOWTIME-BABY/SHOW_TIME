"use client";

import { useRef } from "react";
import { VenueProfileEditor, type VenueProfileValues } from "@/components/venue-profile/venue-profile-editor";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { saveVenuePhotos, saveVenueStage, type VenueGearAnswer } from "@/app/dev/sign-up/actions";
import { saveVenueContacts, saveVenueProfile } from "../../actions";
import { changed, useAutosave } from "./autosave";

type Props = Omit<React.ComponentProps<typeof VenueProfileEditor>, "onChange" | "saveState"> & { venueId: string };

// The venue profile editor saving to the test project as you go. Each part saves on its own when
// it changed: the venue's fields, photos (uploaded from the browser to venue-photos/<venue id>/,
// as files are too big for a Server Action), equipment with its gear details, contacts.
export function VenueProfileLive({ venueId, ...props }: Props) {
  // A new file is uploaded once, then known by its path (keyed by its local preview URL).
  const uploaded = useRef(new Map<string, string>());

  async function upload(file: File, preview: string, prefix: string) {
    const known = uploaded.current.get(preview);
    if (known) return known;
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${venueId}/${prefix}${crypto.randomUUID()}.${ext}`;
    const { error } = await supabaseBrowser().storage.from("venue-photos").upload(path, file, { contentType: file.type });
    if (error) throw error;
    uploaded.current.set(preview, path);
    return path;
  }

  const { state, change } = useAutosave<VenueProfileValues>(props.profile, async (next, last) => {
    const fields = (v: VenueProfileValues) => ({
      name: v.name,
      venueType: v.venueType,
      description: v.description,
      address: v.address,
      place: v.place,
      capacityRange: v.capacityRange,
      capacity: v.capacity,
      loadInNotes: v.loadInNotes,
      links: v.links,
    });
    if (changed(fields(next), fields(last))) await saveVenueProfile(fields(next));

    if (changed(next.photos.map((p) => p.src), last.photos.map((p) => p.src))) {
      const paths = [];
      for (const photo of next.photos) paths.push(photo.file ? await upload(photo.file, photo.src, "") : photo.id);
      await saveVenuePhotos(paths);
    }

    if (changed([next.ticked, next.gear], [last.ticked, last.gear])) {
      const answers: Record<string, VenueGearAnswer[]> = {};
      for (const [slug, items] of Object.entries(next.gear)) {
        answers[slug] = [];
        for (const item of items) {
          const photoPath = item.photo?.file ? await upload(item.photo.file, item.photo.src, "gear-") : item.photo ? pathOf(item.photo.src) : undefined;
          answers[slug].push({ modelId: item.modelId, brand: item.brand, model: item.model, quantity: item.quantity, note: item.note, photoPath });
        }
      }
      await saveVenueStage(next.ticked, answers);
    }

    if (changed(next.contacts, last.contacts)) await saveVenueContacts(next.contacts);
  });

  return <VenueProfileEditor {...props} onChange={change} saveState={state} />;
}

/** The storage path inside a venue-photos public URL. */
function pathOf(src: string) {
  const marker = "/object/public/venue-photos/";
  const at = src.indexOf(marker);
  return at >= 0 ? decodeURIComponent(src.slice(at + marker.length)) : undefined;
}
