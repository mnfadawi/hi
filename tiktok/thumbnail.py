#!/usr/bin/env python3
"""YouTube thumbnails (1280x720) for repair videos: three styles from a BEFORE and an AFTER photo.

Usage: python3 tiktok/thumbnail.py <before.png> <x0,y0,x1,y1> <after.png> <x0,y0,x1,y1> <out-prefix> "<DEVICE>" "<REPAIR>"
Rules: 3-4 big words, high contrast, nothing important in the bottom-right (YouTube's length stamp),
no customer info on screen.
"""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
import make_videos as mv

W, H = 1280, 720
OR = mv.ORANGE
RED, GREEN, INK = (214, 32, 39), (24, 160, 72), (14, 14, 16)
LOGO = "assets/outro/logo-pe.png"


def F(size):
    return mv.font("Black", size)


def fit(word, maxw, start):
    s = start
    while F(s).getlength(word) > maxw:
        s -= 2
    return F(s)


def broken(c):
    c = ImageEnhance.Contrast(c).enhance(1.4)
    return ImageEnhance.Color(c).enhance(0.6).filter(ImageFilter.UnsharpMask(2, 170, 2))


def fixed(c):
    return ImageEnhance.Brightness(ImageEnhance.Contrast(c).enhance(1.15)).enhance(1.05)


def shadow(im, box, r, blur=16, alpha=200, off=(8, 14)):
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    x0, y0, x1, y1 = box
    ImageDraw.Draw(sh).rounded_rectangle((x0 + off[0], y0 + off[1], x1 + off[0], y1 + off[1]), r, fill=(0, 0, 0, alpha))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))


def pill(d, cx, y, text, col, size=40):
    f = F(size)
    w = f.getlength(text)
    d.rounded_rectangle((cx - w / 2 - 26, y, cx + w / 2 + 26, y + size + 20), (size + 20) // 2, fill=col)
    d.text((cx - w / 2, y + 4), text, font=f, fill=(255, 255, 255))


def cover(photo, size):
    """Center-crop to the target shape, then resize (never stretch)."""
    tw, th = size
    w, h = photo.size
    if w / h > tw / th:
        nw = int(h * tw / th); photo = photo.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * th / tw); photo = photo.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return photo.resize(size, Image.LANCZOS)


def card(im, photo, size, pos, label, col, r=28):
    d = ImageDraw.Draw(im)
    c = cover(photo, size)
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), r, fill=255)
    shadow(im, (pos[0], pos[1], pos[0] + size[0], pos[1] + size[1]), r + 2)
    d.rounded_rectangle((pos[0] - 6, pos[1] - 6, pos[0] + size[0] + 6, pos[1] + size[1] + 6), r + 5, fill=col)
    im.paste(c, pos, m)
    pill(d, pos[0] + size[0] / 2, pos[1] + size[1] - 76, label, col)


def arrow(d, cx, cy, r=42, ring=INK):
    d.ellipse((cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6), fill=ring)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=OR)
    d.polygon([(cx - 14, cy - 21), (cx - 14, cy + 21), (cx + 23, cy)], fill=(255, 255, 255))


def logo(im, x, y, w=230, h=130):
    lg = Image.open(LOGO).convert("RGBA")
    lg.thumbnail((w, h), Image.LANCZOS)
    im.alpha_composite(lg, (int(x), int(y)))
    return lg.size


def style_dark(b, a, device, repair, out):
    """A: dark brand background, before/after cards, text column on the right."""
    im = Image.new("RGBA", (W, H), INK + (255,))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((-150, 80, 950, 860), fill=OR + (55,))
    im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(130)))
    d = ImageDraw.Draw(im)
    for j, (L, al) in enumerate([(420, 120), (320, 80), (220, 50)]):
        y = 34 + j * 26
        d.polygon([(W - L, y), (W + 20, y), (W + 5, y + 12), (W - L - 15, y + 12)], fill=OR + (al,))
    card(im, b, (380, 510), (40, 130), "BEFORE", RED)
    card(im, a, (380, 510), (450, 130), "AFTER", GREEN)
    arrow(d, 435, 385)
    x0, fw = 868, W - 868 - 30
    logo(im, x0, 90)
    f1 = fit(device, fw, 62)
    d.text((x0, 250), device, font=f1, fill=(255, 255, 255))
    d.rectangle((x0, 250 + f1.size + 26, x0 + 90, 250 + f1.size + 36), fill=OR)
    y = 250 + f1.size + 62
    f2 = fit(max(repair.split(), key=lambda w: F(60).getlength(w)), fw, 78)   # same size for every word
    for word in repair.split():
        d.text((x0, y), word, font=f2, fill=OR)
        y += f2.size + 10
    im.convert("RGB").save(out, quality=93)


def style_split(b, a, device, repair, out):
    """B: full-photo split, clean title bar across the top."""
    im = Image.new("RGBA", (W, H), INK + (255,))
    im.paste(cover(b, (640, 720)), (0, 0))
    im.paste(cover(a, (640, 720)), (640, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((636, 0, 644, H), fill=OR)
    band = 150                                  # solid title band so the words are always readable
    shadow(im, (0, 0, W, band), 0, blur=12, alpha=160, off=(0, 6))
    d.rectangle((0, 0, W, band), fill=INK)
    d.rectangle((0, band, W, band + 8), fill=OR)
    f = fit(device, 520, 76)
    f2 = fit(repair, W - 120 - f.getlength(device) - 30, 76)
    f = f2 = F(min(f.size, f2.size))
    tw = f.getlength(device) + 26 + f2.getlength(repair)
    x = W / 2 - tw / 2
    y = band / 2 - f.size / 2 - 6
    d.text((x, y), device, font=f, fill=(255, 255, 255))
    d.text((x + f.getlength(device) + 26, y), repair, font=f2, fill=OR)
    pill(d, 320, 610, "BEFORE", RED, 46)
    pill(d, 960, 610, "AFTER", GREEN, 46)
    arrow(d, 640, 435, 46, ring=OR)
    lg = Image.open(LOGO).convert("RGBA")
    lg.thumbnail((150, 90), Image.LANCZOS)
    bx = Image.new("RGBA", (lg.size[0] + 28, lg.size[1] + 20), (255, 255, 255, 235))
    m = Image.new("L", bx.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, bx.size[0] - 1, bx.size[1] - 1), 14, fill=255)
    im.paste(bx, (24, 596), m)
    im.alpha_composite(lg, (38, 606))
    im.convert("RGB").save(out, quality=93)


def style_light(b, a, device, repair, out):
    """C: bright, clean (Apple-store look): white background, cards, dark text."""
    im = Image.new("RGBA", (W, H), (246, 246, 244, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, 14), fill=OR)
    card(im, b, (360, 480), (64, 170), "BEFORE", RED)
    card(im, a, (360, 480), (476, 170), "AFTER", GREEN)
    arrow(d, 458, 410, ring=(246, 246, 244))
    x0, fw = 890, W - 890 - 36
    logo(im, x0, 60, 200, 110)
    f1 = fit(device, fw, 60)
    d.text((x0, 250), device, font=f1, fill=INK)
    y = 250 + f1.size + 30
    f2 = fit(max(repair.split(), key=lambda w: F(60).getlength(w)), fw, 78)   # same size for every word
    for word in repair.split():
        d.text((x0, y), word, font=f2, fill=OR)
        y += f2.size + 10
    title_bar = "PHONE ELECTRIK · TORRANCE"
    fs = mv.font("Bold", 26)
    d.text((64, 78), title_bar, font=fs, fill=(90, 90, 90))
    im.convert("RGB").save(out, quality=93)


if __name__ == "__main__":
    bp, bbox, ap, abox, prefix, device, repair = sys.argv[1:8]
    b = broken(Image.open(bp).convert("RGB").crop(tuple(int(v) for v in bbox.split(","))))
    a = fixed(Image.open(ap).convert("RGB").crop(tuple(int(v) for v in abox.split(","))))
    style_dark(b, a, device, repair, prefix + "-A-dark.jpg")
    style_split(b, a, device, repair, prefix + "-B-split.jpg")
    style_light(b, a, device, repair, prefix + "-C-light.jpg")
    print("made", prefix + "-A/B/C")
