import Image from "next/image";
import type { CSSProperties } from "react";

// The vertical lockup ("show / time" over the lamps and the square), built like the
// website footer (src/components/site/footer.tsx) and design-system/brand/GUIDELINES.md §3.
// `scale` 1 = the footer on desktop: name 132px, print 600px wide, square 497px.
export function BrandLockup({
  scale = 1,
  tone = "paper",
  tagline,
  className = "",
  style,
}: {
  scale?: number;
  tone?: "paper" | "ink";
  tagline?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const onInk = tone === "ink";
  return (
    <div
      role="img"
      aria-label={tagline ? `Showtime. ${tagline}` : "Showtime"}
      className={`inline-flex flex-col items-center font-sans ${onInk ? "text-brand-paper" : "text-brand-ink"} ${className}`}
      style={{ "--k": scale, ...style } as CSSProperties}
    >
      <div aria-hidden className="relative z-10 flex flex-col items-start leading-[0.81] font-bold" style={{ fontSize: "calc(var(--k) * 132px)" }}>
        <span className="tracking-[-0.03em]">show</span>
        <span className="pl-[0.06em] tracking-[-0.01em]">time</span>
      </div>
      <Image
        src="/brand/spotlights.png"
        alt=""
        width={1762}
        height={1800}
        loading="eager"
        style={{ width: "calc(var(--k) * 600px)", height: "auto", marginTop: "calc(var(--k) * -96px)" }}
      />
      {tagline ? (
        <span
          aria-hidden
          className="leading-none font-semibold tracking-[-0.02em]"
          style={{ fontSize: "calc(var(--k) * 68px)", marginTop: "calc(var(--k) * 23px)" }}
        >
          {tagline}
        </span>
      ) : null}
    </div>
  );
}
