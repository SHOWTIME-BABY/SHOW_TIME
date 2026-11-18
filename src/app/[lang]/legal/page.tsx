import type { Metadata } from "next";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { TextPage } from "@/components/site/text-page";

// Publisher: Mía Chávez Ruz as a private individual (decided 18 Nov 2026).
// When Showtime becomes a business, replace with the company name, legal form,
// SIREN and registered address.
// French law (LCEN, art. 6) requires the publisher and the host to be named.
const content = {
  fr: {
    title: "Mentions légales",
    intro: "Informations sur l’éditeur et l’hébergeur du site showtime.baby.",
    sections: [
      { heading: "Édition du site", body: ["Mía Chávez Ruz, à titre personnel.", "Conformément à l’article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), la personne qui édite le site, agissant à titre non professionnel, ne publie pas son adresse. Ses coordonnées ont été communiquées à l’hébergeur.", "Contact : hello@showtime.baby", "Direction de la publication : Mía Chávez Ruz"] },
      { heading: "Hébergeur", body: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. vercel.com"] },
      { heading: "Photographies", body: ["Photos : Safe and Sound (page artistes) et Pexels (licence Pexels). Identité visuelle Showtime : tous droits réservés."] },
    ],
  },
  en: {
    title: "Legal notice",
    intro: "About the publisher and the host of showtime.baby.",
    sections: [
      { heading: "Publisher", body: ["Mía Chávez Ruz, as a private individual.", "As allowed by article 6, III, 2 of French law no. 2004-575 of 21 June 2004 (LCEN), the publisher, a private individual acting in a non-professional capacity, does not publish their address. Their details have been given to the host.", "Contact: hello@showtime.baby", "Publication director: Mía Chávez Ruz"] },
      { heading: "Host", body: ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States. vercel.com"] },
      { heading: "Photographs", body: ["Photos: Safe and Sound (artists page) and Pexels (Pexels licence). Showtime visual identity: all rights reserved."] },
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${content[await getLocale()].title} · Showtime` };
}

export default async function LegalPage() {
  const lang = await getLocale();
  const dict = await getDictionary();
  const c = content[lang];
  return <TextPage title={c.title} intro={c.intro} sections={c.sections} backHref={href("home", lang)} backLabel={dict.confirm.back} />;
}
