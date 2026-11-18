# Show/time poster: spotlights

The two stage lights and their light, in the Scream-style two-tone print (pink `#e682b8` on ink `#2b2929`). In Figma this is the "Spotlights print" layer of "Frame 10 (print treatment)" in the Showtime file.

| File | What it is |
| --- | --- |
| `spotlights-print.png` | The final print, 1762 × 1800 (2x). This is what's in Figma. |
| `spotlights.svg` | Editable vector version, 881 × 900: the box, the two light cones, and each lamp (body, highlight, outline, fins, lens, lens lip, yoke) as named layers. |
| `make_spotlights.py` | Script that draws the print (and the SVG) from the geometry. |

## Editing the SVG

- **In Figma or Illustrator:** move, rotate or recolour any part. The cones are gradient-filled shapes, dense along their upper edge.
- **Grain:** the SVG has a `print-grain` filter on the light. Browsers show it, but it's only a rough preview of the print, and Figma drops SVG filters. So in Figma the cones import as smooth gradients. Add Figma's Noise effect to them, or use the PNG for the exact print.

## Regenerating the print

Needs Python 3 with Pillow.

```bash
python3 make_spotlights.py spotlights-print.png preview.jpg spotlights.svg
```

The geometry is at the top of the script:
- `SRC` holds each lamp's back corners and lens centre (1x pixels; the square box runs from x 78 to 808 and y 160 to 890, its sides touching the outer edge of each lens). Only the left lamp is listed; the right one is its mirror image across the box centre, so both hang at the same height. Change the y values to raise or lower both lamps.
- `TARGETS` sets where each lamp points.
- `HALF_SPREAD` sets how wide each cone opens (22°).
