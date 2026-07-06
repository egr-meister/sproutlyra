# Generates the custom Sproutlyra icon, adaptive icon, and splash screen.
# Requires Pillow: pip install pillow
# Run from the project root: python3 scripts/gen_assets.py
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets")
os.makedirs(OUT, exist_ok=True)

CREAM = (250, 245, 234, 255)
GREEN = (111, 160, 107, 255)
LEAF = (143, 188, 139, 255)
LEAFD = (94, 140, 90, 255)
AQUA = (168, 216, 216, 255)
AQUAD = (126, 182, 182, 255)
TEXT = (51, 71, 91, 255)
SOFT = (119, 131, 154, 255)


def draw_drop(d, cx, cy, r, fill):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.polygon(
        [
            (cx, cy - 2.05 * r),
            (cx - r * 0.90, cy - r * 0.38),
            (cx + r * 0.90, cy - r * 0.38),
        ],
        fill=fill,
    )


def leaf_image(w, h, fill):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    dr.ellipse([0, 0, w - 1, h - 1], fill=fill)
    return im


def draw_sprout(img, cx, base_y, scale):
    d = ImageDraw.Draw(img)
    stem_w = max(6, int(16 * scale))
    top_y = int(base_y - 190 * scale)
    d.line([(cx, base_y), (cx, top_y)], fill=GREEN, width=stem_w)
    d.ellipse(
        [cx - stem_w // 2, top_y - stem_w // 2, cx + stem_w // 2, top_y + stem_w // 2],
        fill=GREEN,
    )
    lw, lh = int(170 * scale), int(80 * scale)
    left = leaf_image(lw, lh, LEAF).rotate(35, expand=True, resample=Image.BICUBIC)
    right = leaf_image(lw, lh, LEAFD).rotate(-30, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(
        left, (int(cx - left.width + 14 * scale), int(top_y - left.height * 0.45))
    )
    img.alpha_composite(right, (int(cx - 14 * scale), int(top_y - right.height * 0.55)))


def artwork(canvas, cx, cy, scale):
    d = ImageDraw.Draw(canvas)
    draw_drop(d, cx, int(cy + 130 * scale), int(150 * scale), AQUA)
    draw_drop(d, cx, int(cy + 130 * scale), int(112 * scale), AQUAD)
    draw_sprout(canvas, cx, int(cy + 40 * scale), scale)


def font(size, bold=True):
    path = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    )
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()


# App icon 1024x1024 (Play Store masks corners automatically)
icon = Image.new("RGBA", (1024, 1024), CREAM)
artwork(icon, 512, 470, 1.55)
icon.convert("RGB").save(os.path.join(OUT, "icon.png"))

# Adaptive icon foreground (transparent background, artwork in safe zone)
ad = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
artwork(ad, 512, 480, 1.05)
ad.save(os.path.join(OUT, "adaptive-icon.png"))

# Splash 1242x2436, warm cream, centered sprout with water drop and app name
sp = Image.new("RGBA", (1242, 2436), CREAM)
artwork(sp, 621, 900, 1.15)
d = ImageDraw.Draw(sp)
f1 = font(110, True)
f2 = font(46, False)
t1 = "Sproutlyra"
t2 = "Personal water log"
w1 = d.textlength(t1, font=f1)
w2 = d.textlength(t2, font=f2)
d.text(((1242 - w1) / 2, 1330), t1, font=f1, fill=TEXT)
d.text(((1242 - w2) / 2, 1480), t2, font=f2, fill=SOFT)
sp.convert("RGB").save(os.path.join(OUT, "splash.png"))

print("assets generated:", sorted(os.listdir(OUT)))
