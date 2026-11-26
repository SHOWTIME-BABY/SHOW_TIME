import type { Metadata } from "next";
import { href, routes } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { Hero } from "@/components/site/hero";
import { LampSection } from "@/components/site/lamp-section";
import { ProofSteps } from "@/components/site/proof-steps";
import { proofFor } from "@/components/site/proof-screens";
import { Showcase } from "@/components/site/showcase";
import { Promises } from "@/components/site/promises";
import { Questions } from "@/components/site/questions";
import { Footer } from "@/components/site/footer";
import { photos } from "@/components/site/photos";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const lang = await getLocale();
  return {
    title: dict.meta.artistsTitle,
    description: dict.meta.artistsDescription,
    alternates: { canonical: href("artists", lang), languages: { fr: routes.artists.fr, en: routes.artists.en } },
    openGraph: { title: dict.meta.artistsTitle, description: dict.meta.artistsDescription, images: ["/brand/app-icon.png"] },
  };
}

// Mobile-first: artists mostly arrive from Instagram on their phone. They
// already chose "I play", so the form comes first, then the proof.
export default async function ArtistsPage() {
  const dict = await getDictionary();
  const lang = await getLocale();
  const a = dict.artistsPage;
  return (
    <main>
      <Hero
        dict={dict}
        lang={lang}
        page="artists"
        sentence={a.sentence}
        cta={a.cta}
        city={dict.home.city}
        picture={{ src: photos.band, alt: a.photoAlt, caption: a.photoCaption }}
      />
      <LampSection dict={dict} lang={lang} defaultRole="artist" paragraph={a.waitlistParagraph} privacyHref={href("privacy", lang)} heading={a.waitlistHeading} familiar />
      <ProofSteps copy={proofFor("artists", dict, lang)} />
      <Showcase heading={dict.showcase.artistsHeading} paragraph={dict.showcase.artistsParagraph} slips={dict.showcase.slips} photo={photos.crowd} photoAlt={dict.showcase.photoAlt} />
      <Promises copy={{ ...dict.promises.artists, ...dict.founder }} />
      <Questions heading={dict.faq.heading} items={dict.faq.artists} />
      <Footer dict={dict} lang={lang} tone="ink" />
    </main>
  );
}
