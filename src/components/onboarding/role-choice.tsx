"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/showtime/choice-cards";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";

type Role = "artist" | "venue";

type RoleChoiceProps = {
  copy: ArtistOnboardingCopy["role"];
  /** What they said on the waitlist, if anything: picked for them. */
  waitlistRole?: Role;
  /** Sets profiles.role once (choose_role). */
  onContinue: (role: Role) => void;
};

// Artist or venue, chosen once (Wonder: Onboarding Role Choice; decision 23 Nov 2026). The waitlist
// answer is picked already; the line above the button says it can't be changed.
export function RoleChoice({ copy: t, waitlistRole, onContinue }: RoleChoiceProps) {
  const [role, setRole] = useState<Role>(waitlistRole ?? "artist");

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-inset-md pt-xl pb-inset-md">
      <div className="flex flex-col gap-sm">
        <p className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">{t.eyebrow}</p>
        <h1 className="text-title-lg font-title">{t.title}</h1>
        {waitlistRole ? <p className="text-body text-muted-foreground">{t.fromWaitlist.replace("{role}", t.waitlistRole[waitlistRole])}</p> : null}
      </div>
      <ChoiceCards
        aria-label={t.title}
        value={role}
        onValueChange={(v) => setRole(v as Role)}
        options={(["artist", "venue"] as const).map((value) => ({ value, title: t[value].title, description: t[value].description }))}
        className="mt-lg"
      />
      <div className="mt-auto flex flex-col gap-sm pt-xl">
        <p className="text-caption text-muted-foreground">{t.once}</p>
        <Button size="lg" onClick={() => onContinue(role)}>
          {t.continue[role]}
        </Button>
      </div>
    </div>
  );
}
