import Link from "next/link";

type Section = { heading: string; body: string[] };

// A long-form text page (privacy, legal notice), set in the brand's colours.
export function TextPage({ title, intro, sections, backHref, backLabel }: { title: string; intro: string; sections: Section[]; backHref: string; backLabel: string }) {
  return (
    <main className="bg-brand-paper px-4 py-6 text-brand-ink md:px-6">
      <Link href={backHref} aria-label={backLabel} className="inline-block text-[44px] leading-[0.81] font-bold tracking-[-0.03em]">
        <span className="block">show</span>
        <span className="block pl-[0.06em]">time</span>
      </Link>
      <article className="mx-auto flex max-w-[720px] flex-col gap-10 py-16">
        <header className="flex flex-col gap-4">
          <h1 className="text-[44px] leading-[0.95] font-bold tracking-[-0.03em] md:text-[64px]">{title}</h1>
          <p className="text-[19px] leading-[1.5]">{intro}</p>
        </header>
        {sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-3">
            <h2 className="text-[24px] leading-[1.15] font-bold">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="text-[17px] leading-[1.6]">{p}</p>
            ))}
          </section>
        ))}
        <Link href={backHref} className="inline-flex h-14 w-fit items-center bg-brand-ink px-7 text-[18px] font-bold text-brand-paper">{backLabel}</Link>
      </article>
    </main>
  );
}
