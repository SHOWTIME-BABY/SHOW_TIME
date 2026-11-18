import Image from "next/image";

type Slip = { venue: string; date: string; title: string; genres: string; pay: string; count: string };

const heights = ["h-[300px]", "h-[380px]", "h-[250px]", "h-[340px]", "h-[290px]", "h-[360px]"];
const tilts = ["", "-rotate-[1.5deg]", "", "rotate-1", "", "-rotate-1"];

// "Output slips along the edge": a full-bleed photo with paper slips of real
// Calls (or applicants) standing along the bottom, cut off by the edge.
export function Showcase({ heading, paragraph, slips, photo, photoAlt }: { heading: string; paragraph: string; slips: Slip[]; photo: string; photoAlt: string }) {
  return (
    <section aria-labelledby="showcase-heading" className="on-ink relative h-[880px] overflow-hidden bg-brand-ink text-brand-paper max-md:h-auto max-md:pt-20">
      <Image src={photo} alt={photoAlt} fill sizes="100vw" className="drift object-cover grayscale max-md:hidden" />
      <div data-reveal className="relative flex flex-col gap-5 bg-[color-mix(in_srgb,var(--st-color-brand-ink)_78%,transparent)] px-4 md:absolute md:top-24 md:left-[18%] md:w-[760px] md:p-8">
        <h2 id="showcase-heading" className="text-[40px] leading-[1] font-bold tracking-[-0.02em] md:text-[48px]">{heading}</h2>
        <p className="text-[18px] leading-[1.45] md:text-[22px]">{paragraph}</p>
      </div>
      <ul className="relative mt-10 flex items-end gap-3 overflow-x-auto px-4 md:absolute md:inset-x-6 md:bottom-0 md:mt-0 md:overflow-visible md:px-0">
        {slips.map((slip, i) => (
          <li
            key={slip.venue}
            className={`flex w-[170px] shrink-0 origin-bottom flex-col gap-1.5 bg-brand-paper p-4 text-brand-ink md:w-auto md:flex-1 ${heights[i % 6]} max-md:h-[260px] ${tilts[i % 6]}`}
          >
            <span className="text-[15px] font-bold">{slip.venue}</span>
            <span aria-hidden className="text-[15px] tracking-[0.2em]">- - - - - - - -</span>
            <span className="text-[15px]">{slip.date}</span>
            <span className="text-[20px] leading-tight font-bold">{slip.title}</span>
            <span className="text-[15px]">{slip.genres}</span>
            <span className="text-[15px]">{slip.pay}</span>
            <span className="text-[15px] font-semibold">{slip.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
