import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
PRINT, ICON_OUT, HOME_OUT = sys.argv[1:4]
# icon: the black square of the print (lamps cropped off, lenses peeking in the corners)
p = Image.open(PRINT).convert("RGBA")
if ICON_OUT == "-":            # PRINT is a finished icon image: use it as is
    icon = p
else:
    S = 2
    icon = p.crop((78*S, 160*S, 808*S, 890*S)).resize((1024, 1024), Image.LANCZOS)
    icon.save(ICON_OUT)  # square master; iOS applies the rounded mask itself

def rounded(img, size):
    im = img.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size*4, size*4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size*4-1, size*4-1), radius=int(size*4*0.2237), fill=255)
    im.putalpha(m.resize((size, size), Image.LANCZOS)); return im

W, H = 1170, 2532
bg = Image.new("RGB", (W, H))
d = ImageDraw.Draw(bg)
for y in range(H):  # quiet dark wallpaper
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(38 + 30*t), int(36 + 14*t), int(52 + 20*t)))
bg = bg.convert("RGBA")
font = lambda s: ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", s)
d = ImageDraw.Draw(bg)
d.text((150, 52), "9:41", font=font(51), fill="white")
# status icons (simple shapes)
d.rounded_rectangle((960, 64, 1040, 100), radius=10, outline="white", width=4); d.rectangle((968, 72, 1022, 92), fill="white")
for i, h in enumerate((14, 22, 30, 38)):
    d.rectangle((830 + i*16, 100 - h, 840 + i*16, 100), fill="white")

ICON = 180; COLS = [81, 81+276, 81+552, 81+828]
placeholder = [(94,94,110),(70,110,150),(150,110,70),(80,130,100),(120,90,140),(160,160,170),(60,60,70),(140,70,80)]
labels = ["Photos","Weather","Notes","Maps","Podcasts","Settings","Clock","Music","Mail","Camera","Wallet","Health","Files","Books","Stocks","News"]
def tile(color):
    t = Image.new("RGBA", (ICON, ICON), color + (255,)); return rounded(t, ICON)
show = rounded(icon, ICON)
k = 0
for r in range(4):
    y = 222 + r*294
    for c in range(4):
        x = COLS[c]
        if (r, c) == (1, 1):
            im, lab = show, "Showtime"
        else:
            im, lab = tile(placeholder[k % len(placeholder)]), labels[k % len(labels)]; k += 1
        bg.alpha_composite(im, (x, y))
        f = font(36); w = d.textlength(lab, font=f)
        d.text((x + ICON/2 - w/2, y + ICON + 18), lab, font=f, fill=(255,255,255,235))
# dock
dock = Image.new("RGBA", (W, H), 0)
ImageDraw.Draw(dock).rounded_rectangle((36, 2232, W-36, 2484), radius=110, fill=(255,255,255,50))
bg.alpha_composite(dock)
for c in range(4):
    bg.alpha_composite(tile(placeholder[(c+3) % 8]), (COLS[c], 2268))
ImageDraw.Draw(bg).rounded_rectangle((W/2-210, 2500, W/2+210, 2515), radius=8, fill="white")
# frame it like a phone
out = Image.new("RGBA", (W+120, H+120), (245,245,247,255))
ph = Image.new("L", (W+40, H+40), 0); ImageDraw.Draw(ph).rounded_rectangle((0,0,W+39,H+39), radius=190, fill=255)
out.paste((20,20,22,255), (40, 40), ph)
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1), radius=170, fill=255)
out.paste(bg, (60, 60), m)
ImageDraw.Draw(out).rounded_rectangle((60+W/2-190, 60+34, 60+W/2+190, 60+144), radius=55, fill=(0,0,0,255))
out.convert("RGB").save(HOME_OUT, quality=92)
