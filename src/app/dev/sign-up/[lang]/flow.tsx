"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { pastGigsCopy } from "@/i18n/app/past-gigs";
import { PastGigsLive } from "@/app/dev/app/[lang]/profile/past-gigs-live";
import type { Locale } from "@/i18n/config";
import type { ArtistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import type { ChipOption } from "@/components/showtime/choice-chips";
import { Notice } from "@/components/showtime/notice";
import { SignUp } from "@/components/onboarding/sign-up";
import { RoleChoice } from "@/components/onboarding/role-choice";
import { ArtistOnboarding, type OnboardingResult } from "@/components/artist-onboarding/artist-onboarding";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { chooseRole, googleSignInUrl, saveArtistOnboarding, sendEmailLink } from "../actions";

type Props = {
  stage: "signUp" | "role" | "artist";
  copy: ArtistOnboardingCopy;
  lang: Locale;
  genres: ChipOption[];
  equipment: ChipOption[];
  /** Shown above sign-up when the email link didn't work. */
  linkError?: boolean;
};

// The real sign-up: Supabase Auth, then the role, then the artist onboarding saved to the test
// project. The server page picks the stage from the session, so a reload lands where they were.
export function SignUpFlow({ stage, copy, lang, genres, equipment, linkError }: Props) {
  const router = useRouter();
  // Known once Finish saved the act: the optional past gigs step needs it.
  const [artistId, setArtistId] = useState<string | undefined>();
  const here = `/dev/sign-up/${lang}`;

  if (stage === "signUp")
    return (
      <>
        {linkError ? (
          <div className="mx-auto w-full max-w-md px-inset-md pt-md">
            <Notice tone="warning">That sign-in link has expired or was opened in another browser. Ask for a new one below.</Notice>
          </div>
        ) : null}
        <SignUp
          copy={copy.signUp}
          onGoogle={async () => {
            window.location.assign(await googleSignInUrl(lang));
          }}
          onEmail={(email) => sendEmailLink(email, lang)}
        />
      </>
    );

  if (stage === "role")
    return (
      <RoleChoice
        copy={copy.role}
        onContinue={async (role) => {
          await chooseRole(role);
          router.refresh();
        }}
      />
    );

  async function save(result: OnboardingResult) {
    const { rider, ...answers } = result;
    const artistId = await saveArtistOnboarding(answers);
    setArtistId(artistId);
    if (rider) {
      const supabase = supabaseBrowser();
      const path = `${artistId}/rider.pdf`;
      const upload = await supabase.storage.from("riders").upload(path, rider, { upsert: true, contentType: "application/pdf" });
      if (upload.error) throw upload.error;
      const update = await supabase.from("artist_profiles").update({ technical_rider_path: path }).eq("id", artistId);
      if (update.error) throw update.error;
    }
  }

  return (
    <>
      <ArtistOnboarding
        copy={copy}
        lang={lang}
        genres={genres}
        equipment={equipment}
        calls={[]}
        hrefs={{ calls: `/dev/app/${lang}/calls`, photo: `/dev/app/${lang}/profile?section=photos` }}
        onFinish={save}
        pastGigs={{
          copy: pastGigsCopy(lang).onboarding,
          editor: artistId ? <PastGigsLive artistId={artistId} copy={pastGigsCopy(lang)} lang={lang} gigs={[]} today={format(new Date(), "yyyy-MM-dd")} bare /> : null,
        }}
      />
      <p className="mx-auto mb-10 w-full max-w-md px-inset-md text-caption text-muted-foreground">
        Dev: once you finish, <a href={here} className="text-primary underline">see what was saved</a> in the test database.
      </p>
    </>
  );
}
