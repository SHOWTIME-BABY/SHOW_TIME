"""Intro layers for the website arrival animation (src/components/site/intro.tsx).

The first part is make_spotlights.py up to the light (same geometry and beams); the
rest draws each can (lens lit or off), each yoke and the lit box as separate layers,
each through the print grain, so the animation ends exactly on the logo print.

Usage: python3 make_intro_layers.py _ _ <full-canvas layers dir> [<cropped pieces dir>]
The site uses the cropped pieces (intro-pieces/, copied to public/brand/intro/):
each can (lens off/lit), each yoke, each beam, and the plain box.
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
REACH = 1.25   # how far the cones are drawn (the beam pieces use 2.0)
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
    reach = BOX * REACH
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


# ---------------------------------------------------------------------------
# Intro layers: same drawing as the print, split so the cans can swing.
# Each layer goes through the same grain + threshold as the print.
# ---------------------------------------------------------------------------
import json
OUTDIR = sys.argv[3]
OUT_W = 1200                       # 2x of the 600px the intro shows at most
random_noise = Image.effect_noise((W, H), 55).filter(ImageFilter.GaussianBlur(0.8))


def draw_can(lp, kp, g, lens_c, lens_on):
    lx, ly = lens_c
    ux, uy = g["u"]; nx, ny = g["n"]; half, L = g["half"], g["L"]
    bx, by = g["back"]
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
                continue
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
                v = max(v, 170)
            lp[x, y] = int(min(255, v))
            kp[x, y] = 255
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
                v = 190
            elif rho > 0.86:
                v = 40
            elif 0.66 < rho < 0.74:
                v = 120 if lens_on else 70
            else:
                # lit: bright pink face; off: dark glass with a faint sheen
                v = (235 - 40 * max(0.0, -pa / ra)) if lens_on else (30 + 45 * max(0.0, pq / rpp))
            lp[x, y] = int(v)
            kp[x, y] = 255


def draw_yoke(light, keep, g):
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


def save_layer(name, lt, kp_img):
    lt = lt.filter(ImageFilter.GaussianBlur(1.6))
    mixed = ImageChops.add(lt, random_noise, scale=1.0, offset=-128)
    ink = mixed.point(lambda v: 255 if v <= 88 else 0).filter(ImageFilter.MedianFilter(3))
    size = (OUT_W, round(H * OUT_W / W))
    # downscale the masks, then snap back to exactly two colours + see-through
    ink = ink.resize(size, Image.LANCZOS).point(lambda v: 255 if v >= 128 else 0)
    alpha = kp_img.resize(size, Image.LANCZOS).point(lambda v: 255 if v >= 128 else 0)
    out = Image.composite(Image.new("RGB", size, INK), Image.new("RGB", size, PINK), ink)
    out = out.quantize(palette=PAL).convert("RGBA")
    out.putalpha(alpha)
    out.save(f"{OUTDIR}/{name}.png", optimize=True)


PAL = Image.new("P", (1, 1))
PAL.putpalette(list(PINK) + list(INK) + [0, 0, 0] * 254)


# stage: the box and the light, no fixtures
save_layer("stage", ImageChops.multiply(beams, box_mask), box_mask)

meta = {"width": W, "height": H}
for i, ((g, lens_c, rp), side) in enumerate(zip(fixtures, ("left", "right"))):
    for on in (True, False):
        lt = Image.new("L", (W, H), 0); kp_img = Image.new("L", (W, H), 0)
        draw_can(lt.load(), kp_img.load(), g, lens_c, on)
        save_layer(f"can-{side}-{'on' if on else 'off'}", lt, kp_img)
    lt = Image.new("L", (W, H), 0); kp_img = Image.new("L", (W, H), 0)
    draw_yoke(lt, kp_img, g)
    save_layer(f"yoke-{side}", lt, kp_img)
    a = math.degrees(math.atan2(g["u"][1], g["u"][0]))
    meta[side] = {"pivot_pct": [g["pivot"][0] / W * 100, g["pivot"][1] / H * 100], "aim_deg": a}
print(json.dumps(meta))

# --- each beam alone (pink grain on transparent, not clipped to the box) and the plain box
PIECES = sys.argv[4] if len(sys.argv) > 4 else OUTDIR

def save_piece(name, rgba):
    size = (OUT_W, round(H * OUT_W / W))
    rgba = rgba.resize(size, Image.LANCZOS)
    a = rgba.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
    rgb = Image.new("RGB", size, PINK if name.startswith("beam") else INK)
    rgb.putalpha(a)
    b = a.getbbox()
    rgb.crop(b).save(f"{PIECES}/{name}.png", optimize=True)
    print(name, "x", b[0] / 2, "y", b[1] / 2, "w", (b[2] - b[0]) / 2, "h", (b[3] - b[1]) / 2)

# Each beam on a bigger canvas (the print's frame cut them right where they
# meet), dissolving along its length so it never ends on a hard line.
# Prints where each piece sits relative to the old beam boxes.
import math as _m
BEAM_BOXES = {"beam-left": (78, 112.5), "beam-right": (0, 111.5)}
PAD = 460                                    # 1x px added on every side
_W, _H = W, H
REACH = 2.0
W, H = _W + 2 * PAD * S, _H + 2 * PAD * S
big_noise = Image.effect_noise((W, H), 55).filter(ImageFilter.GaussianBlur(0.8))
for name, (up, lo) in (("beam-left", CONES[0]), ("beam-right", CONES[1])):
    sh = lambda p: (p[0] + PAD, p[1] + PAD)
    c = cone_light((sh(up[0]), sh(up[1])), (sh(lo[0]), sh(lo[1])))
    mx, my = (up[0][0] + lo[0][0]) / 2 * S + PAD * S, (up[0][1] + lo[0][1]) / 2 * S + PAD * S
    d0, d1 = BOX * 0.95, BOX * 1.6          # start fading (past the meeting point), gone
    fade = Image.new("L", (W, H), 0)
    fp = fade.load()
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            t = min(1.0, max(0.0, (_m.hypot(x - mx, y - my) - d0) / (d1 - d0)))
            v = int(255 * (1 - t * t * (3 - 2 * t)))
            for yy in (y, y + 1):
                for xx in (x, x + 1):
                    if xx < W and yy < H:
                        fp[xx, yy] = v
    cf = ImageChops.multiply(c, fade)
    lt = cf.filter(ImageFilter.GaussianBlur(1.6))
    mixed = ImageChops.add(lt, big_noise, scale=1.0, offset=-128)
    pink = mixed.point(lambda v: 0 if v <= 88 else 255).filter(ImageFilter.MedianFilter(3))
    inside = cf.point(lambda v: 255 if v > 2 else 0)
    piece = Image.new("RGBA", (W, H), PINK + (0,))
    piece.putalpha(ImageChops.multiply(pink, inside))
    k = OUT_W / _W                            # same scale as the other pieces
    piece = piece.resize((round(W * k), round(H * k)), Image.LANCZOS)
    a = piece.getchannel("A").point(lambda v: 255 if v >= 128 else 0)
    rgb = Image.new("RGB", piece.size, PINK); rgb.putalpha(a)
    b = a.getbbox()
    rgb.crop(b).save(f"{PIECES}/{name}.png", optimize=True)
    # piece origin in the 600px logo frame, then relative to the old box
    ox, oy = b[0] / 2 - PAD * 600 / 881, b[1] / 2 - PAD * 600 / 881
    print(name, "dx", round(ox - BEAM_BOXES[name][0], 1), "dy", round(oy - BEAM_BOXES[name][1], 1),
          "w", (b[2] - b[0]) / 2, "h", (b[3] - b[1]) / 2)
W, H = _W, _H

box = Image.new("RGBA", (W, H), INK + (0,))
box.putalpha(box_mask)
save_piece("box", box)
