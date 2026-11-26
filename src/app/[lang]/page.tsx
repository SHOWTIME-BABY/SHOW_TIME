import type { Metadata } from "next";
import { href, routes } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { Hero } from "@/components/site/hero";
import { DarkStage } from "@/components/site/dark-stage";
import { LampSection } from "@/components/site/lamp-section";
import { ProofSteps } from "@/components/site/proof-steps";
import { proofFor } from "@/components/site/proof-screens";
import { Promises } from "@/components/site/promises";
import { Questions } from "@/components/site/questions";
import { Closing } from "@/components/site/closing";
import { Footer } from "@/components/site/footer";
import { photos } from "@/components/site/photos";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const lang = await getLocale();
  return {
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
    alternates: { canonical: href("home", lang), languages: { fr: routes.home.fr, en: routes.home.en } },
    openGraph: { title: dict.meta.homeTitle, description: dict.meta.homeDescription, images: ["/brand/app-icon.png"] },
  };
}

// The argument in order (docs/landing-challenge.md): the dark stage, the two
// lights and the form, a night proved with real app screens, what we refuse.
export default async function Home() {
  const dict = await getDictionary();
  const lang = await getLocale();
  return (
    <main>
      <Hero dict={dict} lang={lang} page="home" sentence={dict.home.sentence} cta={dict.home.cta} city={dict.home.city} />
      <DarkStage copy={dict.dark.home} photo={photos.crowd} />
      <LampSection dict={dict} lang={lang} defaultRole="artist" paragraph={dict.lamp.paragraph} privacyHref={href("privacy", lang)} />
      <ProofSteps copy={proofFor("home", dict, lang)} />
      <Promises copy={{ ...dict.promises.home, ...dict.founder }} />
      <Questions heading={dict.faq.heading} items={dict.faq.home} />
      <Closing
        one={dict.closing.homeOne}
        two={dict.closing.homeTwo}
        primary={{ label: dict.closing.homeArtist, href: `${href("artists", lang)}#waitlist` }}
        secondary={{ label: dict.closing.homeVenue, href: `${href("venues", lang)}#waitlist` }}
        or={dict.closing.or}
        note={dict.closing.homeNote}
      />
      <Footer dict={dict} lang={lang} />
    </main>
  );
}
