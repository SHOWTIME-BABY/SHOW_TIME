import type { Metadata } from "next";
import { href } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { TextPage } from "@/components/site/text-page";

// Controller: Mía Chávez Ruz as a private individual (decided 18 Nov 2026).
const content = {
  fr: {
    title: "Confidentialité",
    intro: "Ce que Showtime fait de votre e-mail pendant la liste d’attente, en clair.",
    sections: [
      { heading: "Ce qu’on collecte", body: ["Votre adresse e-mail, si vous êtes artiste ou lieu, et ce que vous avez choisi d’ajouter : groupe ou solo, ou bien le nom de votre lieu, votre rôle et le type de lieu, ainsi que votre ville et votre pays. On note aussi la langue de la page et, si vous êtes arrivé·e par un lien partagé, d’où il venait (par exemple Instagram)."] },
      { heading: "Pourquoi", body: ["Uniquement pour vous prévenir quand Showtime ouvre à Paris, avec un message adapté aux artistes ou aux lieux. On ne vend ni ne partage vos données, et on ne vous envoie rien d’autre sans votre accord."] },
      { heading: "Base légale", body: ["Votre consentement, donné en vous inscrivant et confirmé par le lien reçu par e-mail. Vous pouvez le retirer à tout moment."] },
      { heading: "Où et combien de temps", body: ["Les données sont stockées chez Supabase, dans un centre de données à Paris (Union européenne). Les e-mails partent via Resend, depuis l’Irlande. Le site est hébergé par Vercel. On garde votre adresse jusqu’à l’ouverture de Showtime, puis on la supprime si vous ne créez pas de compte."] },
      { heading: "Statistiques", body: ["Le site mesure sa fréquentation sans cookies et sans vous identifier. Aucun bandeau cookies n’est donc nécessaire."] },
      { heading: "Vos droits", body: ["Chaque e-mail contient un lien pour supprimer votre adresse en un clic. Pour tout autre droit (accès, rectification, effacement), écrivez à hello@showtime.baby. Vous pouvez aussi saisir la CNIL (cnil.fr)."] },
      { heading: "Responsable du traitement", body: ["Mía Chávez Ruz, à titre personnel. Contact : hello@showtime.baby."] },
    ],
  },
  en: {
    title: "Privacy",
    intro: "What Showtime does with your email while you’re on the waitlist, in plain words.",
    sections: [
      { heading: "What we collect", body: ["Your email address, whether you’re an artist or a venue, and what you chose to add: band or solo, or your venue’s name, your role and the type of venue, plus your city and country. We also note the page’s language and, if you came from a shared link, where it came from (for example Instagram)."] },
      { heading: "Why", body: ["Only to tell you when Showtime opens in Paris, with a message for artists or for venues. We don’t sell or share your data, and we send nothing else without your consent."] },
      { heading: "Legal basis", body: ["Your consent, given when you sign up and confirmed by the link in our email. You can withdraw it at any time."] },
      { heading: "Where and for how long", body: ["Data is stored with Supabase, in a Paris data centre (European Union). Emails are sent through Resend, from Ireland. The site is hosted by Vercel. We keep your address until Showtime opens, then delete it if you don’t create an account."] },
      { heading: "Analytics", body: ["The site counts visits without cookies and without identifying you, so there’s no cookie banner."] },
      { heading: "Your rights", body: ["Every email has a link to delete your address in one click. For any other right (access, correction, erasure), write to hello@showtime.baby. You can also contact the CNIL, France’s data protection authority (cnil.fr)."] },
      { heading: "Data controller", body: ["Mía Chávez Ruz, as a private individual. Contact: hello@showtime.baby."] },
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${content[await getLocale()].title} · Showtime` };
}

export default async function PrivacyPage() {
  const lang = await getLocale();
  const dict = await getDictionary();
  const c = content[lang];
  return <TextPage title={c.title} intro={c.intro} sections={c.sections} backHref={href("home", lang)} backLabel={dict.confirm.back} />;
}
