"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import type { ChipOption } from "@/components/showtime/choice-chips";
import { SignUp } from "@/components/onboarding/sign-up";
import { RoleChoice } from "@/components/onboarding/role-choice";
import { ArtistOnboarding, type MatchingCall, type OnboardingResult } from "@/components/artist-onboarding/artist-onboarding";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { PastGigsSample } from "@/app/dev/fixtures/past-gigs-sample";

type Props = { copy: ArtistOnboardingCopy; lang: Locale; genres: ChipOption[]; equipment: ChipOption[]; calls: MatchingCall[]; base: string };

// Dev-only stand-in for Supabase Auth and saving: each screen just moves to the next, and the
// profile Finish would save is printed at the bottom of the done screen.
export function OnboardingFlow({ copy, lang, genres, equipment, calls, base }: Props) {
  const [stage, setStage] = useState<"signUp" | "role" | "artist">("signUp");
  const [saved, setSaved] = useState<OnboardingResult | null>(null);

  if (stage === "signUp") return <SignUp copy={copy.signUp} onGoogle={() => setStage("role")} onEmail={() => void setTimeout(() => setStage("role"), 1200)} />;
  if (stage === "role") return <RoleChoice copy={copy.role} waitlistRole="artist" onContinue={() => setStage("artist")} />;
  return (
    <>
      <ArtistOnboarding
        copy={copy}
        lang={lang}
        genres={genres}
        equipment={equipment}
        defaults={{ name: "The Low End", band: true, city: "Paris" }}
        calls={calls}
        hrefs={{ calls: base, photo: `${base}/profile` }}
        onFinish={setSaved}
        pastGigs={{ copy: pastGigsCopy(lang).onboarding, editor: <PastGigsSample copy={pastGigsCopy(lang)} lang={lang} gigs={[]} today="2026-12-06" bare /> }}
      />
      {saved ? (
        <pre className="mx-auto mb-10 w-full max-w-md overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">
          {`Would save (dev):\n${JSON.stringify({ ...saved, rider: saved.rider?.name }, null, 2)}`}
        </pre>
      ) : null}
    </>
  );
}
