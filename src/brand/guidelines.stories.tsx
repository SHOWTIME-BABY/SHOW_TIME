import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppLogo } from "@/components/showtime/app-logo";
import Image from "next/image";
import type { ReactNode } from "react";
import { BrandLockup } from "./brand-lockup";
import { SpacingMap } from "./spacing-map";

// Brand guidelines, shown with the real artwork. The rules live in
// design-system/brand/GUIDELINES.md (source of truth): change them there first,
// then here, then refresh the Wonder mirror (Page 2, "Brand ·" artboards).

function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="flex max-w-[1100px] flex-col gap-8 font-sans">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-tight font-bold">{title}</h1>
        <p className="max-w-[680px] text-[16px] leading-[1.5] text-muted-foreground">{intro}</p>
      </div>
      {children}
    </div>
  );
}

function Rule({ label, children, tone = "paper" }: { label: string; children: ReactNode; tone?: "paper" | "ink" }) {
  return (
    <figure className="flex flex-col gap-3">
      <div className={`flex min-h-[260px] items-center justify-center p-10 ${tone === "ink" ? "bg-brand-ink" : "bg-brand-paper"}`}>{children}</div>
      <figcaption className="text-[14px] leading-[1.45]">{label}</figcaption>
    </figure>
  );
}

const meta = {
  title: "Brand/Guidelines",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Logo: Story = {
  render: () => (
    <Page
      title="The logo"
      intro="Three parts, always together: the name (show over time, Instrument Sans Bold), two stage lights on T yokes, and the square with the beams crossing in it. The name sits above the square, between the lights."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Rule label="Paper (default): ink on pink.">
          <BrandLockup scale={0.5} />
        </Rule>
        <Rule label="Reversed: pink on ink, for dark surfaces." tone="ink">
          <BrandLockup scale={0.5} tone="ink" />
        </Rule>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Rule label="App icon: the beams crossing, no name. For the home screen and anywhere the lockup would be too small.">
          <Image src="/brand/app-icon.png" alt="Showtime app icon" width={160} height={160} className="rounded-[36px]" />
        </Rule>
        <Rule label="One-line name: website hero only, where the name spans the page.">
          <span className="text-[72px] leading-[0.8] font-bold tracking-[-0.045em] text-brand-ink">showtime</span>
        </Rule>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Rule label="App header: the app icon beside the name. One line in the artist app, show / time stacked and left-aligned in the venue app, the square exactly as tall as the two words. App screens only (AppLogo)." tone="ink">
          <span className="flex flex-col gap-4">
            <AppLogo />
            <AppLogo layout="stacked" />
          </span>
        </Rule>
      </div>
    </Page>
  ),
};

export const Artwork: Story = {
  render: () => (
    <Page
      title="Artwork"
      intro="The lights and the square are a two-tone print with grain, never flat vector shapes. Always use the files in public/brand/ (spotlights.png, or the layers in splash/). Don't redraw, smooth or vectorise them, and don't add blur, gradients or shadows."
    >
      <div className="grid gap-6 md:grid-cols-3">
        <Rule label="Can, lit: grainy ink body, pink outline, fins and lens.">
          <div aria-hidden style={{ flexShrink: 0, width: 290, height: 287, background: "url(/brand/splash/can-left-on.png) -2px -65px / 1200px 1226px no-repeat" }} />
        </Rule>
        <Rule label="Yoke: the T the can hangs from.">
          <div aria-hidden style={{ width: 83, height: 216, background: "url(/brand/splash/yoke-left.png) -101px -11px / 1200px 1226px no-repeat" }} />
        </Rule>
        <Rule label="Order, back to front: square and beams, yokes, cans, name.">
          <BrandLockup scale={0.3} />
        </Rule>
      </div>
    </Page>
  ),
};

export const Construction: Story = {
  render: () => (
    <Page
      title="Construction and spacing"
      intro="Measured on the website footer (1× = print 600px wide, square S = 497px). One unit sets the rhythm: x, the gap between “time” and the square. The tagline sits 2x under the square, and the clear space is 4x."
    >
      <div className="flex flex-col items-start gap-8">
        <Rule label="Spacing map over the real lockup, at 0.8×, with the tagline: SemiBold, 2x under the square, never wider than it.">
          <SpacingMap scale={0.8} />
        </Rule>
        <table className="w-full max-w-[760px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 pr-6 font-semibold">Measure</th>
              <th className="py-2 pr-6 font-semibold">At 1×</th>
              <th className="py-2 font-semibold">Of S</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Square width (S)", "497 px", "1"],
              ["x: “time” baseline → square", "19 px", "0.039"],
              ["2x: square → tagline top", "38.5 px", "0.077"],
              ["Name size · Bold", "132 px", "0.27"],
              ["Name width, centred", "318 px", "0.64"],
              ["Name inset from each side", "90 px", ""],
              ["Lamps beyond the square", "52 px each", "0.105"],
              ["Yoke T bars", "start at the square’s edges", ""],
              ["Tagline size · SemiBold", "68 px", "0.137"],
              ["Tagline width", "at most S", "≤ 1"],
              ["Lockup, no tagline", "598 × 718 px", "1.2 × 1.44"],
              ["Clear space (proposed)", "4x = 76 px", ""],
              ["Minimum width (proposed)", "square 160 px / 25 mm", ""],
            ].map(([a, b, c]) => (
              <tr key={a} className="border-b border-border">
                <td className="py-2 pr-6">{a}</td>
                <td className="py-2 pr-6 tabular-nums">{b}</td>
                <td className="py-2 tabular-nums">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  ),
};

export const Colour: Story = {
  render: () => (
    <Page
      title="Colour"
      intro="Two colours in the logo: pink and ink (5.7:1, AA at any size). Brand surfaces use the brand tokens. In app screens pink is the primary action colour and ink is never used (ADR 0010)."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { name: "brand-paper", hex: "#e682b8", cls: "bg-brand-paper text-brand-ink", use: "Grounds, beams, lens" },
          { name: "brand-paper-soft", hex: "#eea8cd", cls: "bg-brand-paper-soft text-brand-ink", use: "Website bands, secondary buttons" },
          { name: "brand-ink", hex: "#2b2929", cls: "bg-brand-ink text-brand-paper", use: "Name, square, lamps, website type" },
        ].map((c) => (
          <div key={c.name} className={`flex h-[200px] flex-col justify-end gap-1 p-5 ${c.cls}`}>
            <span className="text-[20px] font-bold">{c.name}</span>
            <span className="text-[15px] font-semibold tabular-nums">{c.hex}</span>
            <span className="text-[14px]">{c.use}</span>
          </div>
        ))}
      </div>
    </Page>
  ),
};

export const Typography: Story = {
  render: () => (
    <Page title="Typography" intro="One typeface: Instrument Sans (ADR 0003). Hierarchy comes from size and weight.">
      <div className="flex flex-col gap-6 bg-brand-paper p-10 text-brand-ink">
        {[
          { label: "Name in the logo · Bold 700 · line height 0.81", el: <span className="text-[96px] leading-[0.81] font-bold tracking-[-0.03em]">show</span> },
          { label: "Tagline · SemiBold 600 · −0.02 em · ends with a full stop", el: <span className="text-[40px] leading-none font-semibold tracking-[-0.02em]">Lights up.</span> },
          { label: "Website hero sentence · Medium 500", el: <span className="text-[20px] leading-[1.4] font-medium">Venues post the dates they need filled.</span> },
          { label: "Website labels and footer links · SemiBold 600", el: <span className="text-[16px] font-semibold">hello@showtime.baby</span> },
        ].map((t) => (
          <div key={t.label} className="flex flex-col gap-2 border-b border-brand-ink/30 pb-6">
            {t.el}
            <span className="text-[14px]">{t.label}</span>
          </div>
        ))}
      </div>
    </Page>
  ),
};

export const Taglines: Story = {
  render: () => (
    <Page
      title="Tagline"
      intro="“Lights up.” in English, « Pleins feux. » in French (decided 1 Dec 2026): the theatre cue for the show starting. Under the square, centred, SemiBold, ending with a full stop. One language per piece."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Rule label="English · paper">
          <BrandLockup scale={0.45} tagline="Lights up." />
        </Rule>
        <Rule label="French · paper">
          <BrandLockup scale={0.45} tagline="Pleins feux." />
        </Rule>
        <Rule label="English · reversed" tone="ink">
          <BrandLockup scale={0.45} tone="ink" tagline="Lights up." />
        </Rule>
        <Rule label="French · reversed" tone="ink">
          <BrandLockup scale={0.45} tone="ink" tagline="Pleins feux." />
        </Rule>
      </div>
      <p className="max-w-[62ch] text-[15px]">
        Also shortlisted, not chosen: “Light the night.” / « Allume la nuit. » (its French says <i>tu</i>). Dropped earlier: Live the stage, Play the night, Light the stage, Live ain’t
        dead, Light it up / Mets le feu, Go on / En scène.
      </p>
    </Page>
  ),
};

export const Donts: Story = {
  name: "Don'ts",
  render: () => (
    <Page title="Don'ts" intro="Each example breaks one rule. Never do these.">
      <div className="grid gap-6 md:grid-cols-3">
        <Rule label="Don't recolour or add a third colour.">
          <BrandLockup scale={0.3} style={{ filter: "hue-rotate(160deg)" }} />
        </Rule>
        <Rule label="Don't stretch or squash.">
          <BrandLockup scale={0.3} style={{ transform: "scaleX(1.4)" }} />
        </Rule>
        <Rule label="Don't rotate the lockup.">
          <BrandLockup scale={0.3} style={{ transform: "rotate(-8deg)" }} />
        </Rule>
        <Rule label="Don't add shadows or glows.">
          <BrandLockup scale={0.3} style={{ filter: "drop-shadow(0 0 18px #fff)" }} />
        </Rule>
        <Rule label="Don't set the name in another font.">
          <BrandLockup scale={0.3} style={{ fontFamily: "Georgia, serif" }} />
        </Rule>
        <Rule label="Don't blur or smooth the grain.">
          <BrandLockup scale={0.3} style={{ filter: "blur(2px)" }} />
        </Rule>
      </div>
    </Page>
  ),
};
