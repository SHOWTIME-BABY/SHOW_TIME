"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import type { GearItem, GearModelOption } from "@/components/showtime/gear-details-sheet";
import type { GridPhoto } from "@/components/showtime/photo-grid";
import { Notice } from "@/components/showtime/notice";
import { BasicsStep, type BasicsValues } from "@/components/venue-onboarding/basics-step";
import { PhotosStep, type EditablePhoto } from "@/components/venue-onboarding/photos-step";
import { StageStep } from "@/components/venue-onboarding/stage-step";
import { ReviewStep, type ReviewData } from "@/components/venue-onboarding/review-step";
import type { VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { saveVenueBasics, saveVenuePhotos, saveVenueStage, type VenueGearAnswer } from "../actions";

export type VenueStep = "basics" | "photos" | "stage" | "review";

type Props = {
  step: VenueStep;
  copy: VenueOnboardingCopy;
  /** /dev/sign-up/<lang>; each step is ?step=… on it. */
  here: string;
  venueId?: string;
  basics?: Partial<BasicsValues>;
  /** Saved photos: id is the storage path, src its public URL. */
  photos?: GridPhoto[];
  groups?: EquipmentGroup[];
  models?: Record<string, GearModelOption[]>;
  ticked?: string[];
  gear?: Record<string, GearItem[]>;
  review?: ReviewData;
};

// The venue onboarding against the test project: each Continue saves that step, then opens the
// next one, so "Save & exit" (or a reload) keeps what's done. Photos go from the browser straight
// to storage (venue-photos/<venue id>/…), as files are too big for a Server Action.
export function VenueFlow({ step, copy, here, venueId, basics, photos, groups = [], models = {}, ticked, gear, review }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const href = (s: VenueStep) => `${here}?step=${s}`;

  async function run(work: () => Promise<unknown>, next: string) {
    setSaving(true);
    setFailed(false);
    try {
      await work();
      router.push(next);
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  async function upload(file: File, prefix: string) {
    const supabase = supabaseBrowser();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${venueId}/${prefix}${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("venue-photos").upload(path, file, { contentType: file.type });
    if (error) throw error;
    return path;
  }

  const status = (
    <>
      {saving ? (
        <p role="status" className="text-caption text-muted-foreground">
          Saving…
        </p>
      ) : null}
      {failed ? <Notice tone="warning">That didn&rsquo;t save. Check your connection and try again.</Notice> : null}
    </>
  );

  if (step === "basics")
    return (
      <>
        {status}
        <BasicsStep copy={copy} defaultValues={basics} onContinue={(values) => run(() => saveVenueBasics(values), href("photos"))} />
      </>
    );

  if (step === "photos")
    return (
      <>
        {status}
        <PhotosStep
          copy={copy}
          defaultPhotos={photos}
          backHref={href("basics")}
          onContinue={(next: EditablePhoto[]) =>
            run(async () => {
              const paths = [];
              for (const photo of next) paths.push(photo.file ? await upload(photo.file, "") : photo.id);
              await saveVenuePhotos(paths);
            }, href("stage"))
          }
        />
      </>
    );

  if (step === "stage")
    return (
      <>
        {status}
        <StageStep
          copy={copy}
          groups={groups}
          models={models}
          defaultValue={ticked}
          defaultGear={gear}
          backHref={href("photos")}
          onContinue={(result) =>
            run(async () => {
              const answers: Record<string, VenueGearAnswer[]> = {};
              for (const [slug, items] of Object.entries(result.gear)) {
                answers[slug] = [];
                for (const item of items) {
                  const photoPath = item.photo?.file ? await upload(item.photo.file, "gear-") : item.photo ? pathOf(item.photo.src) : undefined;
                  answers[slug].push({ modelId: item.modelId, brand: item.brand, model: item.model, quantity: item.quantity, note: item.note, photoPath });
                }
              }
              await saveVenueStage(result.ticked, answers);
            }, href("review"))
          }
        />
      </>
    );

  return (
    <ReviewStep
      copy={copy}
      venue={review!}
      editHrefs={{ basics: href("basics"), photos: href("photos"), stage: href("stage") }}
      // Post a Call isn't built yet: publishing shows what the database holds.
      onPublish={() => router.push(here)}
    />
  );
}

/** The storage path inside a venue-photos public URL. */
function pathOf(src: string) {
  const marker = "/object/public/venue-photos/";
  const at = src.indexOf(marker);
  return at >= 0 ? decodeURIComponent(src.slice(at + marker.length)) : undefined;
}
