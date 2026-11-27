"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PHOTO_MAX_BYTES, PHOTO_TYPES, PhotoGrid, type GridPhoto } from "@/components/showtime/photo-grid";
import { format, type VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { StepActions } from "./step-actions";

type PhotosStepProps = {
  copy: VenueOnboardingCopy;
  /** Photos already saved (storage URLs), in order. */
  defaultPhotos?: GridPhoto[];
  backHref: string;
  /** Called with the photos in order; new ones carry their File for upload. */
  onContinue: (photos: EditablePhoto[]) => void;
};

// Step 2 of the venue onboarding (Wonder: "Venue Onboarding Photos"). Photos are optional:
// a venue can continue without any and add them later from its profile.
export function PhotosStep({ copy, defaultPhotos = [], backHref, onContinue }: PhotosStepProps) {
  const t = copy.photos;
  const [photos, setPhotos] = useState<EditablePhoto[]>(defaultPhotos);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-sm">
        <h1 className="text-title-lg font-title">{t.title}</h1>
        <p className="text-body text-muted-foreground">{t.intro}</p>
      </div>

      <PhotoEditor copy={copy} photos={photos} onChange={setPhotos} />

      <StepActions className="flex items-center justify-between gap-sm">
        <Button asChild variant="ghost" size="lg">
          <Link href={backHref}>{t.back}</Link>
        </Button>
        <Button size="lg" onClick={() => onContinue(photos)}>
          {t.next}
        </Button>
      </StepActions>
    </div>
  );
}

export type EditablePhoto = GridPhoto & { file?: File };

// The photo grid with what goes around it: file checks (type, size), local previews, the formats
// line, errors and screen-reader announcements. Used by onboarding and the venue profile editor.
export function PhotoEditor({ copy, photos, onChange }: { copy: VenueOnboardingCopy; photos: EditablePhoto[]; onChange: (photos: EditablePhoto[]) => void }) {
  const t = copy.photos;
  const [errors, setErrors] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState("");

  // Local previews are blob: URLs; free them when they're removed or the editor closes.
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function addFiles(files: File[]) {
    const problems: string[] = [];
    const added = files.flatMap((file) => {
      if (!PHOTO_TYPES.includes(file.type)) {
        problems.push(format(t.badType, { name: file.name }));
        return [];
      }
      if (file.size > PHOTO_MAX_BYTES) {
        problems.push(format(t.tooBig, { name: file.name }));
        return [];
      }
      const src = URL.createObjectURL(file);
      previews.current.add(src);
      return [{ id: crypto.randomUUID(), src, file }];
    });
    setErrors(problems);
    if (added.length) {
      onChange([...photos, ...added]);
      setAnnouncement(added.length === 1 ? t.addedOne : format(t.added, { n: added.length }));
    }
  }

  return (
    <div className="flex flex-col gap-sm">
      <PhotoGrid
        photos={photos}
        copy={t.grid}
        onAddFiles={addFiles}
        onChange={(next, change) => {
          const removed = photos.find((photo) => !next.includes(photo));
          if (removed && previews.current.has(removed.src)) {
            URL.revokeObjectURL(removed.src);
            previews.current.delete(removed.src);
          }
          onChange(next);
          setAnnouncement(
            change.kind === "removed" ? t.removed : change.kind === "cover" ? t.nowCover : format(t.moved, { n: change.position }),
          );
        }}
      />

      <div className="flex flex-col gap-xs">
        <p className="text-caption text-muted-foreground">{t.formats}</p>
        {errors.map((error) => (
          <p key={error} role="alert" className="text-caption text-error">
            {error}
          </p>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

export function PhotoTips({ copy }: { copy: VenueOnboardingCopy }) {
  const t = copy.photos;
  return (
    <aside aria-labelledby="photo-tips-title" className="flex flex-col gap-3 rounded-card bg-card p-5">
      <h2 id="photo-tips-title" className="text-label font-title">
        {t.tipsTitle}
      </h2>
      <ul className="flex flex-col gap-xs text-label text-muted-foreground">
        {t.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
        <li>{t.avoid}</li>
      </ul>
    </aside>
  );
}
