import type { Metadata } from "next";
import { href, routes } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { Hero } from "@/components/site/hero";
import { DarkStage } from "@/components/site/dark-stage";
import { ProofSteps } from "@/components/site/proof-steps";
import { proofFor } from "@/components/site/proof-screens";
import { LampSection } from "@/components/site/lamp-section";
import { Promises } from "@/components/site/promises";
import { Questions } from "@/components/site/questions";
import { Closing } from "@/components/site/closing";
import { Footer } from "@/components/site/footer";
import { photos } from "@/components/site/photos";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const lang = await getLocale();
  return {
    title: dict.meta.venuesTitle,
    description: dict.meta.venuesDescription,
    alternates: { canonical: href("venues", lang), languages: { fr: routes.venues.fr, en: routes.venues.en } },
    openGraph: { title: dict.meta.venuesTitle, description: dict.meta.venuesDescription, images: ["/brand/app-icon.png"] },
  };
}

// Venues are the colder audience: the proof comes before the form, and the
// hero button jumps straight to the form for anyone already convinced.
export default async function VenuesPage() {
  const dict = await getDictionary();
  const lang = await getLocale();
  const v = dict.venuesPage;
  return (
    <main>
      <Hero dict={dict} lang={lang} page="venues" sentence={v.sentence} cta={v.cta} city={v.city} />
      <DarkStage copy={dict.dark.venues} photo={photos.crowd} />
      <ProofSteps copy={proofFor("venues", dict, lang)} />
      <LampSection dict={dict} lang={lang} defaultRole="venue" paragraph={v.lampParagraph} privacyHref={href("privacy", lang)} />
      <Promises copy={{ ...dict.promises.venues, ...dict.founder }} />
      <Questions heading={dict.faq.heading} items={dict.faq.venues} />
      <Closing
        one={dict.closing.venuesOne}
        two={dict.closing.venuesTwo}
        primary={{ label: dict.closing.venuesPrimary, href: "#waitlist" }}
        secondary={{ label: dict.closing.venuesSecondary, href: `${href("artists", lang)}#waitlist` }}
        or={dict.closing.or}
        note={dict.closing.venuesNote}
      />
      <Footer dict={dict} lang={lang} />
    </main>
  );
}
