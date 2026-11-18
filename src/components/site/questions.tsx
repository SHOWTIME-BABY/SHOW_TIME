type QA = { q: string; a: string };

// "A band per question": full-width bands alternating two pinks, every answer visible.
export function Questions({ heading, items }: { heading: string; items: QA[] }) {
  return (
    <section id="questions" aria-labelledby="questions-heading" className="scroll-mt-4">
      <div className="flex h-[220px] items-end bg-brand-paper-soft px-4 pb-6 md:h-[360px] md:px-6 md:pb-10">
        <h2 id="questions-heading" className="text-[52px] leading-[0.9] font-bold tracking-[-0.04em] md:text-[100px]">{heading}</h2>
      </div>
      <dl>
        {items.map((item, i) => (
          <div
            key={item.q}
            data-reveal
            className={`flex flex-col gap-3 px-5 py-8 md:flex-row md:items-start md:justify-between md:gap-6 md:px-6 md:py-14 ${i % 2 ? "bg-brand-paper-soft" : "bg-brand-paper"}`}
          >
            <dt className="text-[22px] leading-[1.15] font-bold md:w-[560px] md:text-[32px] md:leading-[1.1] md:tracking-[-0.01em]">{item.q}</dt>
            <dd className="text-[17px] leading-[1.5] md:w-[640px] md:text-[19px]">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
