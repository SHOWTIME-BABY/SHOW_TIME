export type PromisesCopy = { heading: string; statement: string; record: string; quote?: string; signature?: string };

// "What we'll never do": the refusals set large on ink, and beside them the
// founder's note, so trust comes from what we refuse and who made it.
export function Promises({ copy }: { copy: PromisesCopy }) {
  return (
    <section aria-labelledby="promises-heading" className="on-ink bg-brand-ink px-4 py-20 text-brand-paper md:px-6 md:py-[160px]">
      <div className="mx-auto grid max-w-[1392px] gap-16 lg:grid-cols-12 lg:gap-6">
        <div data-reveal className="flex flex-col gap-8 lg:col-span-7">
          <h2 id="promises-heading" className="text-[40px] leading-[0.95] font-bold tracking-[-0.03em] md:text-[60px]">{copy.heading}</h2>
          <p className="max-w-[38ch] text-[24px] leading-[1.25] font-semibold md:text-[36px] md:leading-[1.2]">{copy.statement}</p>
          {/* An empty record is hidden (Home and Artists, 26 Nov 2026: the "keep track" lines are on hold). */}
          {copy.record ? <p className="max-w-[48ch] text-[18px] leading-[1.5] md:text-[20px]">{copy.record}</p> : null}
        </div>
        {copy.quote ? (
          <figure data-reveal className="flex flex-col justify-end gap-5 lg:col-span-4 lg:col-start-9">
            <blockquote className="text-[22px] leading-[1.35] md:text-[24px]">{copy.quote}</blockquote>
            <figcaption className="text-[18px] font-semibold">{copy.signature}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}
