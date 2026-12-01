# Vertical lockup with tagline

> The brand rules (logo, artwork, colour, type, taglines) live in `design-system/brand/GUIDELINES.md`. This file only describes the tagline exports.

The vertical Showtime logo ("show / time" above the two lamps and the square), with a tagline under the square. It is the same lockup as the website footer (`src/components/site/footer.tsx`, desktop size), plus the tagline.

Status: **decided 1 Dec 2026: "Lights up." / « Pleins feux. »** (Mía). Set in SemiBold (decided 24 Nov).

| Use | English | French |
| --- | --- | --- |
| The tagline | `en/showtime-lights-up.png` | `fr/showtime-pleins-feux.png` |

Each comes full size (2880 × 3800 px) and `-1080` (1080 × 1425 px, social posts).

**The shortlist it was chosen from (25 Nov 2026):**

| English | French | Note |
| --- | --- | --- |
| Light the night. | Allume la nuit. | Lights the stage and the night of someone who didn't expect a gig. French uses *tu*. |
| **Lights up.** (chosen) | **Pleins feux.** (chosen) | The theatre cue for the show starting: the second half of "house lights down, stage lights up". No *tu*/*vous*. |

Dropped: "Live the stage." / "Vis la scène.", "Play the night." / "Joue la nuit.", "Light the stage." / "Allume la scène.", "Live ain't dead." Also considered and dropped on 25 Nov: "Light it up." / "Mets le feu." (fire imagery is a PR risk for venues) and "Go on." / "En scène." (too vague).

## Files

| Folder | What it holds |
| --- | --- |
| `en/`, `fr/` | One PNG per tagline: full size (2880 × 3800 px) and `-1080` (1080 × 1425 px, for social posts). Pink background. |
| `compare-shortlist.png` | The two shortlisted pairs side by side, English on top. |
| `compare-en-fr.png` | The first four pairs (24 Nov), English on top. |
| `source/lockup.html` | The page the PNGs are rendered from. Change the tagline text, open it in Chrome at 2880 × 3800, screenshot. |

## Typography

| Element | Font | Weight | Size (at 1×) | Line height | Letter spacing |
| --- | --- | --- | --- | --- | --- |
| "show" | Instrument Sans | Bold 700 | 132 px | 0.81 | −0.03 em |
| "time" | Instrument Sans | Bold 700 | 132 px | 0.81 | −0.01 em, indented 0.06 em |
| Tagline | Instrument Sans | SemiBold 600 | 68 px | 1 | −0.02 em |

- "show" and "time" are left-aligned to each other (not centred), and the pair is centred over the square.
- The tagline is sentence case and ends with a full stop. It's centred under the square.
- Use the curly apostrophe (’, not ') and real accents (scène).

## Spacing

1× is the website footer on desktop: the lamps artwork (`public/brand/spotlights.png`) is 600 px wide, so the square is 497 px wide. The exports are drawn at 4×.

| Distance | At 1× | Relative to the square width (S) |
| --- | --- | --- |
| Square width | 497 px | S |
| Name size | 132 px | 0.27 S |
| "time" baseline → top of the square | 19 px | 0.039 S |
| Bottom of the square → top of the tagline's tallest letters (L, t, h) | 38.5 px (2 × the gap above) | 0.077 S |
| Tagline size | 68 px | 0.137 S |
| Lamps artwork overlap with the name block | −96 px | — |

Rule of thumb: the tagline sits twice as far below the square as the name sits above it.

## Artwork

The lamps and the square are a two-tone print with a grain (pink `#e682b8` on ink `#2b2929`), never flat vector shapes. Always use these files, don't redraw them.

| File | What it is |
| --- | --- |
| `public/brand/spotlights.png` | The whole print in one image (1762 × 1800, transparent): both lamps, the square and the two crossing beams. Used by the website footer and these lockups. The square runs from x 156 to 1616 and y 320 to 1780. |
| `public/brand/splash/*.png` | The same print split into layers on one 1200 × 1226 frame (half the size of `spotlights.png`, same positions): `stage` (square + beams), `yoke-left/right` (the T hangers), `can-left/right-on` (lit lens) and `can-left/right-off` (dark lens). Used by the app splash and the Wonder logo. |
| `design-system/brand/poster-showtime/` | How the print was made (`make_spotlights.py`) and an editable SVG of the geometry. |

- **The cans:** grainy black bodies with pink outlines, fins and a pink lens. Each hangs from a T yoke and is tilted towards the centre, so the two beams cross in the middle of the square.
- **Layer order** (back to front): square and beams, yokes, cans, then the name.
- **Grain:** comes from the print. Don't add blur, gradients or shadows on top.
- **In Wonder:** the logo is the "Logo Vertical Pieces" artboard on Page 2 (at 2×). Each piece is its own layer, so the cans can be moved or rotated. The beams belong to the square layer, so they don't follow a can that's turned.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `brand-paper` | `#e682b8` | Background |
| `brand-ink` | `#2b2929` | Name, square, tagline |

The reversed version (pink on ink) swaps the two, as the footer's `tone="ink"` does.
