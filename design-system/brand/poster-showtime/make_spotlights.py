"""Show/time spotlights, v2: geometry-driven so the cans can be re-aimed.

Same canvas as the Figma render source (box 641px with 120px side and 160px top
headroom), rendered at 2x, two-tone pink on ink with grain.
Each can keeps the size and pivot measured from Mía's layers; only its aim changes.
"""
import math, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT, PREVIEW = sys.argv[1], sys.argv[2]
S = 2
# the black square: left edge at the left lens, right edge at the right lens,
# top where it was; height = width so it stays a square
SIDE, TOP, BOX = 78 * S, 160 * S, 730 * S
W, H = 881 * S, 900 * S
AIM_SIDE, AIM_BOX = 120 * S, 641 * S   # the aim was set on the earlier 641px box; kept as is
PINK, INK = (230, 130, 184), (43, 41, 41)

# measured from the Figma render (1x): back corners and lens centre of each can
SRC = [
    {"back": ((66, 52), (13, 196)), "front": (195, 184)},
]
# the right lamp is the left one mirrored across the box centre, so both hang at the same height
MID = (78 + 808) / 2
SRC.append({"back": tuple((2 * MID - x, y) for x, y in SRC[0]["back"]),
            "front": (2 * MID - SRC[0]["front"][0], SRC[0]["front"][1])})
# aim: the lower corner in front of each can (slightly inside the box)
TARGETS = [(AIM_SIDE + AIM_BOX * 0.70, TOP + AIM_BOX * 1.0)]
TARGETS.append((2 * MID * S - TARGETS[0][0], TARGETS[0][1]))

box_mask = Image.new("L", (W, H), 0)
ImageDraw.Draw(box_mask).rectangle((SIDE, TOP, SIDE + BOX - 1, TOP + BOX - 1), fill=255)

light = Image.new("L", (W, H), 0)     # 0 = ink, 255 = full pink
keep = box_mask.copy()               # what is printed (box + fixtures breaking out)
beams = Image.new("L", (W, H), 0)


def geom(src, target):
    (ax, ay), (bx, by) = [(x * S, y * S) for x, y in src["back"]]
    fx, fy = src["front"][0] * S, src["front"][1] * S
    cx, cy = (ax + bx) / 2, (ay + by) / 2
    L = math.hypot(fx - cx, fy - cy)
    half = math.hypot(ax - bx, ay - by) / 2
    u0 = ((fx - cx) / L, (fy - cy) / L)
    px, py = cx + u0[0] * L * 0.42, cy + u0[1] * L * 0.42          # pivot (knob)
    a = math.atan2(target[1] - py, target[0] - px)
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux
    if ny > 0:                                                    # n points to the upper side
        nx, ny = -nx, -ny
    back = (px - ux * L * 0.42, py - uy * L * 0.42)
    front = (px + ux * L * 0.58, py + uy * L * 0.58)
    return dict(L=L, half=half, u=(ux, uy), n=(nx, ny), pivot=(px, py), back=back, front=front)


def beam_cone(g, target):
    """Cone of light from the lens to the target, widening, fading with distance."""
    ux, uy = g["u"]; nx, ny = g["n"]
    lx, ly = g["front"][0] - ux * 28 * S, g["front"][1] - uy * 28 * S
    rp = g["half"] * 1.0
    dist = math.hypot(target[0] - lx, target[1] - ly) * 1.15
    far_half = BOX * 0.42
    t_c = ((W / 2 - lx) / ux) / dist           # where this beam reaches the centre line
    cone = Image.new("L", (W, H), 0)
    ImageDraw.Draw(cone).polygon([
        (lx + nx * rp * 0.55, ly + ny * rp * 0.55),
        (lx + ux * dist + nx * far_half, ly + uy * dist + ny * far_half),
        (lx + ux * dist - nx * far_half, ly + uy * dist - ny * far_half),
        (lx - nx * rp * 0.55, ly - ny * rp * 0.55),
    ], fill=255)
    cone = cone.filter(ImageFilter.GaussianBlur(9))
    # intensity: strong at the lens, fading along the axis, a bit brighter in the core
    grad = Image.new("L", (W, H), 0)
    gp = grad.load()
    step = 3
    for y in range(0, H, step):
        for x in range(0, W, step):
            dx, dy = x - lx, y - ly
            t = (dx * ux + dy * uy) / dist
            if t < -0.05:
                continue
            s = abs(dx * nx + dy * ny) / (rp + (far_half - rp) * max(0, t))
            # faint and sparse near the lamp, peaking just past the crossing, dissolving below
            bump = math.exp(-((t - t_c) / 0.12) ** 2)
            after = max(0.0, t - t_c) / max(0.05, 1 - t_c)
            v = (76 + 48 * bump) * max(0.0, 1 - 1.05 * after) ** 2.3 * (1 - 0.25 * min(1.0, s))
            for yy in range(y, min(H, y + step)):
                for xx in range(x, min(W, x + step)):
                    gp[xx, yy] = int(max(0, min(255, v)))
    return ImageChops.multiply(cone, grad), (lx, ly), rp


fixtures = []
cones = []
for src, target in zip(SRC, TARGETS):
    g = geom(src, target)
    cone, lens_c, rp = beam_cone(g, target)
    cones.append(cone)
    fixtures.append((g, lens_c, rp))
# soft add: the crossing glows, but the overlap doesn't simply double
hi, lo = ImageChops.lighter(*cones), ImageChops.darker(*cones)
beams = ImageChops.add(hi, lo.point(lambda v: int(v * 0.5)))

# pool where the light lands, low in the box
# --- light as two cones, edges traced by Mia (1x canvas coords) ---------------
# each: (upper edge start, upper edge end), (lower edge start, lower edge end)
HALF_SPREAD = math.radians(22)
CONES = []
for g, (lx, ly), rp in fixtures:
    a = math.atan2(g["u"][1], g["u"][0])
    nx, ny = g["n"]                                  # points to the upper side
    up0 = ((lx + nx * rp * 0.95) / S, (ly + ny * rp * 0.95) / S)
    lo0 = ((lx - nx * rp * 0.95) / S, (ly - ny * rp * 0.95) / S)
    # which rotation sense lifts the edge toward the upper side?
    sgn = 1 if (math.cos(a - 0.1) * nx + math.sin(a - 0.1) * ny) > (math.cos(a + 0.1) * nx + math.sin(a + 0.1) * ny) else -1
    au, al = a - sgn * HALF_SPREAD, a + sgn * HALF_SPREAD
    CONES.append(((up0, (up0[0] + math.cos(au) * 500, up0[1] + math.sin(au) * 500)),
                  (lo0, (lo0[0] + math.cos(al) * 500, lo0[1] + math.sin(al) * 500))))
def cone_light(upper, lower):
    (u0, u1), (l0, l1) = [[(x * S, y * S) for x, y in seg] for seg in (upper, lower)]
    au = math.atan2(u1[1] - u0[1], u1[0] - u0[0])
    al = math.atan2(l1[1] - l0[1], l1[0] - l0[0])
    # measure from where the two edges meet (behind the lens), so the cone is
    # lit right from both ends of the lens
    d1 = (math.cos(au), math.sin(au)); d2 = (math.cos(al), math.sin(al))
    den = d1[0] * d2[1] - d1[1] * d2[0]
    k = ((l0[0] - u0[0]) * d2[1] - (l0[1] - u0[1]) * d2[0]) / den
    cx, cy = u0[0] + d1[0] * k, u0[1] + d1[1] * k
    lens_mid = ((u0[0] + l0[0]) / 2, (u0[1] + l0[1]) / 2)
    reach = BOX * 1.25
    poly = Image.new("L", (W, H), 0)
    ImageDraw.Draw(poly).polygon([
        u0, (u0[0] + math.cos(au) * reach, u0[1] + math.sin(au) * reach),
        (l0[0] + math.cos(al) * reach, l0[1] + math.sin(al) * reach), l0,
    ], fill=255)
    poly = poly.filter(ImageFilter.GaussianBlur(1.5))
    out = Image.new("L", (W, H), 0)
    op = out.load()
    span = al - au
    while span > math.pi: span -= 2 * math.pi
    while span < -math.pi: span += 2 * math.pi
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            dx, dy = x - cx, y - cy
            r = math.hypot(dx, dy)
            if r < 1:
                continue
            d = math.atan2(dy, dx) - au
            while d > math.pi: d -= 2 * math.pi
            while d < -math.pi: d += 2 * math.pi
            e = 1 - d / span                      # 1 at the upper edge .. 0 at the lower edge
            if e < -0.05 or e > 1.05:
                continue
            e = max(0.0, min(1.0, e))
            t = max(0.0, (math.hypot(x - lens_mid[0], y - lens_mid[1])) / BOX)
            v = (48 + 80 * e ** 2.6)              # dense along the upper edge
            v *= 0.72 + 0.28 * min(1.0, t * 3.2)  # faint right at the lens, full a bit further
            v *= 1 - 0.5 * max(0.0, t - 0.55)     # thins out far away
            v = int(max(0, min(255, v)))
            for yy in (y, y + 1):
                for xx in (x, x + 1):
                    if xx < W and yy < H:
                        op[xx, yy] = v
    return ImageChops.multiply(out, poly)

c1, c2 = [cone_light(u, l) for u, l in CONES]
hi, lo = ImageChops.lighter(c1, c2), ImageChops.darker(c1, c2)
beams = ImageChops.add(hi, lo.point(lambda v: int(v * 0.62)))   # overlap builds up

pool = Image.new("L", (W, H), 0)
ImageDraw.Draw(pool).ellipse((SIDE + BOX * 0.12, TOP + BOX * 0.83, SIDE + BOX * 0.88, TOP + BOX * 1.04), fill=0)
beams = ImageChops.add(beams, pool.filter(ImageFilter.GaussianBlur(40)))
beams = ImageChops.multiply(beams, box_mask)
light = ImageChops.lighter(light, beams)

lp = light.load()
kp = keep.load()
for g, (lx, ly), rp in fixtures:
    ux, uy = g["u"]; nx, ny = g["n"]; half, L = g["half"], g["L"]
    bx, by = g["back"]
    # --- can body (cylinder seen from the side)
    body = Image.new("L", (W, H), 0)
    fxp, fyp = g["front"]
    ImageDraw.Draw(body).polygon([
        (bx + nx * half, by + ny * half), (fxp + nx * half * 1.04, fyp + ny * half * 1.04),
        (fxp - nx * half * 1.04, fyp - ny * half * 1.04), (bx - nx * half, by - ny * half),
    ], fill=255)
    bp = body.load()
    x0, y0, x1, y1 = body.getbbox()
    for y in range(y0, y1):
        for x in range(x0, x1):
            if not bp[x, y]:
                continue
            qa, qq = (x - lx) * ux + (y - ly) * uy, (x - lx) * nx + (y - ly) * ny
            if qa > 0 and math.hypot(qa / (half * 0.34 * 1.04), qq / (half * 1.04 * 1.04)) > 1:
                continue                      # nothing sticks out past the bezel
            dx, dy = x - bx, y - by
            t = (dx * ux + dy * uy) / L
            s = (dx * nx + dy * ny) / half
            v = 175 * math.exp(-((s - 0.55) / 0.24) ** 2) + 120 * math.exp(-((s + 0.9) / 0.07) ** 2)
            v *= 0.55 + 0.45 * min(1.0, max(0.0, t))
            for ft in (0.16, 0.27, 0.38):
                d = t - ft
                if 0 <= d < 0.018:
                    v = max(v, 150 * (0.4 + 0.6 * max(0, s + 0.2)))
                elif 0.018 <= d < 0.036:
                    v = min(v, 10)
            if t < 0.035:
                v = 40
            elif t < 0.07:
                v = max(v, 165)
            if 0.86 < t < 0.9:
                v = max(v, 185)
            if abs(s) > 0.97:
                v = max(v, 170)               # outline of the can
            lp[x, y] = int(min(255, v))
            kp[x, y] = 255
    # --- lens: narrow oval on the can front, perpendicular to the axis
    ra, rpp = half * 0.34, half * 1.04
    R = int(rpp + 6)
    for y in range(int(ly - R), int(ly + R)):
        for x in range(int(lx - R), int(lx + R)):
            if not (0 <= x < W and 0 <= y < H):
                continue
            dx, dy = x - lx, y - ly
            pa, pq = dx * ux + dy * uy, dx * nx + dy * ny
            rho = math.hypot(pa / ra, pq / rpp)
            if rho > 1:
                continue
            if rho > 0.95:
                v = 190                        # thin rounded lip
            elif rho > 0.86:
                v = 40
            elif 0.66 < rho < 0.74:
                v = 120
            else:
                v = 235 - 40 * max(0.0, -pa / ra)
            lp[x, y] = int(v)
            kp[x, y] = 255
    # --- yoke: knob at the pivot, arm up to a clamp
    px, py = g["pivot"]
    top_y, arm = 14 * S, 13 * S
    d = ImageDraw.Draw(light); k = ImageDraw.Draw(keep)
    for dr, fill in ((d, 0), (k, 255)):
        dr.rectangle((px - arm / 2, top_y, px + arm / 2, py), fill=fill)
        dr.rectangle((px - 30 * S, top_y - 6 * S, px + 30 * S, top_y + 14 * S), fill=fill)
        dr.ellipse((px - 17 * S, py - 17 * S, px + 17 * S, py + 17 * S), fill=fill)
    d.rectangle((px - arm / 2, top_y, px - arm / 2 + 4 * S, py), fill=175)
    d.rectangle((px - 30 * S, top_y - 6 * S, px + 30 * S, top_y - 2 * S), fill=175)
    d.ellipse((px - 17 * S, py - 17 * S, px + 17 * S, py + 17 * S), outline=190, width=4 * S)
    d.ellipse((px - 5 * S, py - 5 * S, px + 5 * S, py + 5 * S), fill=170)

# grain + threshold
light = light.filter(ImageFilter.GaussianBlur(1.6))
noise = Image.effect_noise((W, H), 55).filter(ImageFilter.GaussianBlur(0.8))
mixed = ImageChops.add(light, noise, scale=1.0, offset=-128)
ink = mixed.point(lambda v: 255 if v <= 88 else 0).filter(ImageFilter.MedianFilter(3))
out = Image.composite(Image.new("RGB", (W, H), INK), Image.new("RGB", (W, H), PINK), ink).convert("RGBA")
out.putalpha(keep)
out.save(OUT)

prev = Image.new("RGBA", (W, H), PINK + (255,))
prev.alpha_composite(out)
prev.convert("RGB").resize((W // 2, H // 2)).save(PREVIEW)
print(out.size)


# --- editable SVG: same geometry as the print, as named vector layers ----------
def write_svg(path):
    k = 1 / S                                   # back to 1x units (881 x 801)
    P = lambda x, y: f"{x * k:.1f},{y * k:.1f}"
    pink, ink = "#e682b8", "#2b2929"
    o = []
    o.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W * k:.0f}" height="{H * k:.0f}" viewBox="0 0 {W * k:.0f} {H * k:.0f}">')
    o.append('<title>Show/time spotlights</title>')
    o.append('<defs>')
    # print grain: renders in browsers / Illustrator; Figma drops SVG filters (use its Noise effect there)
    o.append('<filter id="print-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
             '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="noise"/>'
             '<feColorMatrix in="noise" type="luminanceToAlpha" result="na"/>'
             '<feComposite in="SourceAlpha" in2="na" operator="arithmetic" k1="0" k2="1.0" k3="0.9" k4="-0.66" result="sum"/>'
             '<feComponentTransfer in="sum" result="th"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>'
             f'<feFlood flood-color="{pink}"/><feComposite in2="th" operator="in"/></filter>')
    o.append(f'<clipPath id="box-clip"><rect x="{SIDE * k:.0f}" y="{TOP * k:.0f}" width="{BOX * k:.0f}" height="{BOX * k:.0f}"/></clipPath>')
    for i, (upper, lower) in enumerate(CONES):
        (u0, u1), (l0, l1) = upper, lower
        # gradient across the cone: dense along the upper edge, thin at the lower edge
        mu = ((u0[0] + u1[0]) / 2, (u0[1] + u1[1]) / 2); ml = ((l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2)
        o.append(f'<linearGradient id="cone-{i}" gradientUnits="userSpaceOnUse" x1="{ml[0]:.1f}" y1="{ml[1]:.1f}" x2="{mu[0]:.1f}" y2="{mu[1]:.1f}">'
                 f'<stop offset="0" stop-color="{pink}" stop-opacity="0.12"/>'
                 f'<stop offset="0.7" stop-color="{pink}" stop-opacity="0.3"/>'
                 f'<stop offset="1" stop-color="{pink}" stop-opacity="0.7"/></linearGradient>')
    o.append('</defs>')
    o.append(f'<g id="box"><rect x="{SIDE * k:.0f}" y="{TOP * k:.0f}" width="{BOX * k:.0f}" height="{BOX * k:.0f}" fill="{ink}"/></g>')
    o.append('<g id="light" clip-path="url(#box-clip)"><g id="light-grain" filter="url(#print-grain)">')
    for i, (upper, lower) in enumerate(CONES):
        (u0, u1), (l0, l1) = upper, lower
        def ext(a0, a1, r=1.6):
            return (a0[0] + (a1[0] - a0[0]) * r, a0[1] + (a1[1] - a0[1]) * r)
        pts = [u0, ext(u0, u1), ext(l0, l1), l0]
        o.append(f'<path id="cone-{"left" if i == 0 else "right"}" d="M{" L".join(f"{x:.1f},{y:.1f}" for x, y in pts)} Z" fill="url(#cone-{i})"/>')
    o.append('</g></g>')
    for side_name, (g, (lx, ly), rp) in zip(("left", "right"), fixtures):
        ux, uy = g["u"]; nx, ny = g["n"]; half, L = g["half"], g["L"]
        bx, by = g["back"]
        ra, rpp = half * 0.34, half * 1.04
        ang = math.degrees(math.atan2(uy, ux))
        up_end = (lx + nx * rpp, ly + ny * rpp); lo_end = (lx - nx * rpp, ly - ny * rpp)
        b_up = (bx + nx * half, by + ny * half); b_lo = (bx - nx * half, by - ny * half)
        o.append(f'<g id="lamp-{side_name}">')
        # body: back edge, two long sides, rounded front following the lens
        o.append(f'<path id="body" d="M{P(*b_up)} L{P(*up_end)} A{ra * k:.1f},{rpp * k:.1f} {ang:.1f} 0 1 {P(*lo_end)} L{P(*b_lo)} Z" fill="{ink}"/>')
        # highlight band along the upper side, and the thin outline
        hb0 = (bx + nx * half * 0.7, by + ny * half * 0.7); hb1 = (lx + nx * rpp * 0.7, ly + ny * rpp * 0.7)
        hb2 = (lx + nx * rpp * 0.4, ly + ny * rpp * 0.4); hb3 = (bx + nx * half * 0.4, by + ny * half * 0.4)
        o.append(f'<path id="highlight" d="M{P(*hb0)} L{P(*hb1)} L{P(*hb2)} L{P(*hb3)} Z" fill="{pink}" opacity="0.35"/>')
        o.append(f'<path id="outline" d="M{P(*b_up)} L{P(*up_end)} M{P(*b_lo)} L{P(*lo_end)}" stroke="{pink}" stroke-width="1.5" fill="none"/>')
        # cooling fins and back cap
        fins = []
        for ft in (0.16, 0.27, 0.38, 0.06):
            cxp, cyp = bx + ux * L * ft, by + uy * L * ft
            fins.append(f"M{P(cxp + nx * half, cyp + ny * half)} L{P(cxp - nx * half, cyp - ny * half)}")
        o.append(f'<path id="fins" d="{" ".join(fins)}" stroke="{pink}" stroke-width="2" fill="none"/>')
        # lens with a thin lip
        o.append(f'<ellipse id="lens" cx="{lx * k:.1f}" cy="{ly * k:.1f}" rx="{ra * k:.1f}" ry="{rpp * k:.1f}" transform="rotate({ang:.1f} {lx * k:.1f} {ly * k:.1f})" fill="{pink}" stroke="{ink}" stroke-width="4"/>')
        o.append(f'<ellipse id="lens-lip" cx="{lx * k:.1f}" cy="{ly * k:.1f}" rx="{ra * k:.1f}" ry="{rpp * k:.1f}" transform="rotate({ang:.1f} {lx * k:.1f} {ly * k:.1f})" fill="none" stroke="{pink}" stroke-width="1.5"/>')
        # yoke: arm, clamp, knob
        px, py = g["pivot"]
        top_y, arm = 14 * S, 13 * S
        o.append(f'<g id="yoke"><rect x="{(px - arm / 2) * k:.1f}" y="{top_y * k:.1f}" width="{arm * k:.1f}" height="{(py - top_y) * k:.1f}" fill="{ink}"/>'
                 f'<rect x="{(px - arm / 2) * k:.1f}" y="{top_y * k:.1f}" width="2" height="{(py - top_y) * k:.1f}" fill="{pink}"/>'
                 f'<rect x="{(px - 30 * S) * k:.1f}" y="{(top_y - 6 * S) * k:.1f}" width="60" height="20" fill="{ink}"/>'
                 f'<circle cx="{px * k:.1f}" cy="{py * k:.1f}" r="15" fill="{ink}" stroke="{pink}" stroke-width="4"/>'
                 f'<circle cx="{px * k:.1f}" cy="{py * k:.1f}" r="5" fill="{pink}"/></g>')
        o.append('</g>')
    o.append('</svg>')
    open(path, "w").write("\n".join(o))


if len(sys.argv) > 3:
    write_svg(sys.argv[3])
