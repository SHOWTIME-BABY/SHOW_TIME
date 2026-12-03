# Showtime brand guidelines

The rules for the Showtime brand: the logo, its artwork, colour, type and taglines. **This file is the source of truth.** Storybook (`Brand/` stories) shows the same rules with the real artwork, and the Wonder file mirrors Storybook. When they disagree, this file wins: fix the others to match.

Agents: read this before making anything with the logo, a poster, a share image, a splash screen or website brand surfaces. App screens follow `design-system/README.md` instead (see "Brand vs app" below).

Status labels: **Decided** = Mía decided it. **Proposed** = written by Claude from what's in use, still to confirm with Mía.

## 1. The logo

Showtime's logo is a lockup of three parts, always together:

1. **The name**, "show" over "time", in Instrument Sans Bold.
2. **Two stage lights** (cans), each hanging from a T yoke, tilted towards each other.
3. **The square** (the stage), with the two beams crossing in it.

The name sits above the square, between the two lights. The lights' beams cross in the middle of the square. **Decided** (the spotlights print, 18 Nov 2026, ADR 0010).

### Versions

| Version | What it is | Where it's used |
| --- | --- | --- |
| Vertical lockup | The three parts as above. The main logo. | Website footer, posters, share images, the app splash |
| Vertical lockup + tagline | The same, with the tagline under the square: "Lights up." / « Pleins feux. » (section 6). | Posters, social posts. |
| One-line name | "showtime" on one line, the lights above it. | Website hero only, where the name spans the page |
| App icon | The beams crossing, cropped from the print, no name. | `public/brand/app-icon.png`, home screen icon |
| App header | The app icon beside the name: "showtime" on one line (artist app) or "show / time" stacked and left-aligned (venue app), with the square exactly as tall as the two words: the top of the "h" on its top edge, the foot of "time" on its bottom edge, nothing past either (**Decided**, 3 Dec 2026); the icon alone in the compact sidebar. **Decided** (26 Nov 2026) | App screens' headers only, through `AppLogo` (`src/components/showtime/app-logo.tsx`). The header is far under the print's minimum size, so the print isn't used there. |

### Tones

- **Paper (default):** ink on pink. Name, square and lamp bodies in ink `#2b2929`, ground in pink `#e682b8`.
- **Reversed:** pink on ink, as the footer's `tone="ink"`. Use it on dark surfaces.
- No other colourways. **Decided**

## 2. Artwork

The lights and the square are a **two-tone print with grain**, never flat vector shapes. **Decided**

- **The cans:** grainy ink bodies with pink outlines, fins and a pink lens (lit). Each hangs from a T yoke and is tilted towards the centre.
- **The beams:** pink light that starts dense at the lens and breaks into grain as it spreads. They cross in the middle of the square.
- **The grain** comes from the print itself. Don't add blur, gradients, glows or shadows on top.
- Always use the files below. Don't redraw, trace or vectorise the lamps.

| File | What it is |
| --- | --- |
| `public/brand/spotlights.png` | The whole print in one image (1762 × 1800, transparent): lamps, square and beams. The square runs from x 156 to 1616 and y 320 to 1780. |
| `public/brand/splash/*.png` | The same print split into layers on one 1200 × 1226 frame (half the size of `spotlights.png`, same positions): `stage` (square + beams), `yoke-left/right`, `can-left/right-on` (lit lens), `can-left/right-off` (dark lens). |
| `design-system/brand/poster-showtime/` | How the print is made (`make_spotlights.py`) and an editable SVG of its geometry. |

**Layer order**, back to front: square and beams, yokes, cans, name.

## 3. Construction and spacing

Measured on the website footer at desktop size (`src/components/site/footer.tsx`), where the print is 600 px wide. **S** is the square's width (497 px there). **Decided** (24 Nov 2026)

| Measure | At 1× | Relative to S |
| --- | --- | --- |
| Square width | 497 px | S |
| Name size ("show", "time") | 132 px | 0.27 S |
| Name line height | 0.81 | |
| "time" baseline → top of the square | 19 px | 0.039 S |
| Print overlap under the name block | −96 px | |
| Bottom of the square → top of the tagline | 38.5 px | 0.077 S (2 × the gap above) |
| Tagline size | 68 px | 0.137 S |

- "show" and "time" are left-aligned to each other. The pair is centred over the square.
- "show": letter spacing −0.03 em. "time": letter spacing −0.01 em, indented 0.06 em.
- Phones (footer): name 72 px, print 326 px wide, overlap −52 px. Same proportions.

### Spacing map

One unit drives the vertical rhythm: **x = the gap between "time" and the square** (19 px at 1×, 0.039 S). Storybook's `Brand/Guidelines → Construction` draws this map over the real lockup.

| # | Relationship | Value at 1× | Rule |
| --- | --- | --- | --- |
| 1 | "time" baseline → top of the square | 19 px | **x** |
| 2 | Bottom of the square → top of the tagline's tallest letters | 38.5 px | **2x** |
| 3 | Name width ("show") | 318 px | 0.64 S, centred on the square's axis |
| 4 | Name inset from each side of the square | 90 px | equal on both sides |
| 5 | Yoke T bars | start at the square's left and right edges | the lamps hang from the stage's corners |
| 6 | Lamps beyond the square | 52 px each side | 0.105 S; lockup width 598 px ≈ 1.2 S |
| 7 | Top of the yokes | 117 px below the top of "show" | the yokes start just below the top of "time" |
| 8 | Lockup height, no tagline | 718 px | ≈ 1.44 S |
| 9 | Tagline width | at most S | never wider than the square; "Lights up." is about 0.6 S, « Pleins feux. » about 0.7 S |
| 10 | Clear space around the lockup | 76 px | **4x**, measured from the lamps, the name and the tagline (**Proposed**) |

Everything shares one vertical axis: the centre of the square, the name and the tagline line up on it.

### Tagline

The tagline is "Lights up." in English and « Pleins feux. » in French (**Decided**, 1 Dec 2026, section 6). Its style (**Decided**, 24 Nov 2026): **Instrument Sans SemiBold 600**, 68 px at 1× (0.137 S), letter spacing −0.02 em, sentence case, ends with a full stop, centred, **2x** under the square. Both languages follow this.

### Minimum size — **Proposed**

The square at least 160 px wide on screen (name about 43 px), 25 mm in print. Below that the grain turns to noise: use the app icon instead.

## 4. Colour

| Token | Hex | Role |
| --- | --- | --- |
| `brand-paper` | `#e682b8` | The print's pink: grounds, beams, lens |
| `brand-paper-soft` | `#eea8cd` | Lighter pink: alternating website bands, secondary website buttons |
| `brand-ink` | `#2b2929` | The print's ink: name, square, lamp bodies, website type |

- Two colours only in the logo: pink and ink. **Decided** (ADR 0010)
- Pink and ink contrast at 5.7:1, so ink text on pink (and pink on ink) passes WCAG AA at any size.

### Brand vs app — **Decided** (ADR 0010)

- **Brand surfaces** (website, posters, share images, splash) use `brand-*` tokens.
- **App screens** are dark (zinc, ADR 0002). There, pink is the primary action colour (`action.primary`), and ink is never used.
- Never put `brand-paper` as a background inside app screens, and never use ink as a UI grey.

## 5. Typography

One typeface: **Instrument Sans** (ADR 0003). **Decided**

| Use | Weight | Notes |
| --- | --- | --- |
| The name in the logo | Bold 700 | Line height 0.81, tight letter spacing (section 3) |
| Website hero name | Bold 700 | Line height 0.8, letter spacing −0.045 em |
| Taglines | SemiBold 600 | Sentence case, letter spacing −0.02 em, ends with a full stop |
| Website headings | Bold 700 | |
| Website hero sentence | Medium 500 | |
| Website labels, footer links | SemiBold 600 | |

- Never set the name in another font, never in capitals, never on one line except in the website hero.
- Use the curly apostrophe (’) and real accents (scène).

## 6. Tagline — **Decided** (1 Dec 2026)

| English | French |
| --- | --- |
| **Lights up.** | **Pleins feux.** |

The theatre cue for the show starting, the second half of "house lights down, stage lights up" (the manifesto's last line). It speaks to no one in particular, so it signs anything for artists, venues or both, in both languages, without a *tu* or *vous*. Mía chose it on 1 Dec 2026 over "Light the night." / « Allume la nuit. », whose French *tu* clashed with venue-facing material.

- Set in **Instrument Sans SemiBold 600**, under the square, centred. **Decided** (24 Nov 2026)
- **2x** below the square, twice the name-to-square gap (section 3, spacing map). **Decided**
- Never wider than the square.
- Ends with a full stop. **Decided**
- One language per piece: English on English material, French on French. Don't stack both under one lockup. **Proposed**

Also shortlisted, not chosen: "Light the night." / « Allume la nuit. ». Dropped earlier: Live the stage, Play the night, Light the stage, Live ain't dead, Light it up / Mets le feu (fire imagery), Go on / En scène (too vague). See `taglines/README.md`.

Exports: `design-system/brand/taglines/en/showtime-lights-up.png` and `fr/showtime-pleins-feux.png` (full size and `-1080` for social posts). The other exports in those folders are the candidates that weren't chosen.

## 7. Don'ts

- Don't recolour the logo, add a third colour or use gradients.
- Don't redraw, smooth or vectorise the lamps, or remove the grain.
- Don't move the lamps away from the square or change their angle (the beams must still cross).
- Don't separate the name from the lamps and square, except in the website hero, the app icon and the app header (app icon beside the name).
- Don't stretch, rotate or outline the lockup, or add shadows or glows.
- Don't put the logo on a photo or a busy background. Use a flat pink or ink field.
- Don't set the name in another font or weight.

## Where these rules live

| Place | Role |
| --- | --- |
| This file | Source of truth. Change the rules here first. |
| Storybook, `Brand/` (`src/brand/`) | The rules shown with the real artwork. Update in the same change as this file. |
| Wonder, Page 2, "Brand · 1 Logo" to "Brand · 7 Donts" | A mirror of the Storybook pages, one image per page (2 layers each, light on Wonder's limits). The editable logo is the "Logo Vertical Pieces" artboard. |

**Refreshing the Wonder mirror** after a change: with Storybook running, capture each `Brand/Guidelines` story at 1200 px wide and 2× (`iframe.html?id=brand-guidelines--<story>`), upload each image to Wonder and swap it into its "Brand ·" artboard.
