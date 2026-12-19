import json, os, hashlib
from PIL import Image, ImageDraw, ImageFont

KU_XB = os.environ.get("FONT_XB", "/usr/share/fonts/truetype/noto/NotoKufiArabic-ExtraBold.ttf")
KU_M  = os.environ.get("FONT_M", "/usr/share/fonts/truetype/noto/NotoKufiArabic-Medium.ttf")
LAT   = os.environ.get("FONT_LAT", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")

COL = {"رياضة":"#0f766e","اقتصاد":"#b45309","تكنولوجيا":"#6d28d9","فن":"#be185d",
       "سياسة":"#1d4ed8","عربي":"#0e7490","عالمي":"#7c3aed","صحة":"#15803d","أخبار":"#475569"}

d = json.load(open("/tmp/gen/feed.json", encoding="utf-8"))
os.makedirs("/tmp/gen/site/assets/og", exist_ok=True)
W, H = 1200, 630


def sid(s):
    return hashlib.md5(s["link"].encode()).hexdigest()[:10]


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


# ---------- text sanitising + mixed-script RTL drawing ----------
from fontTools.ttLib import TTFont as _TTF
_KU_CMAP = set(_TTF(KU_XB).getBestCmap().keys())
_REPL = {"«": "", "»": "", "(": "", ")": "", "[": "", "]": "", "{": "", "}": "",
         "\u201c": "", "\u201d": "", "\u2018": "", "\u2019": "", "\"": "", "'": "", "`": "",
         "\u2013": "\u060c", "\u2014": "\u060c", "\u00b7": "\u060c", "\u2022": "\u060c",
         "\u2026": "\u060c", ":": "\u060c", "!": "\u060c", ",": "\u060c", "?": "\u061f",
         "%": "\u066a", "-": " ", "_": " ", "/": " ", "\\": " ", "|": " ", "&": " و ",
         "+": " ", "=": " ", "*": " ", "\u00ab": "", "\u00bb": "",
         "0": "\u0660", "1": "\u0661", "2": "\u0662", "3": "\u0663", "4": "\u0664",
         "5": "\u0665", "6": "\u0666", "7": "\u0667", "8": "\u0668", "9": "\u0669"}


def sanitize(txt):
    """drop/map every char the Arabic font cannot draw, so no tofu boxes appear"""
    out = []
    for ch in txt:
        ch = _REPL.get(ch, ch)
        for c2 in ch:
            if c2.isspace():
                out.append(" ")
            elif ord(c2) in _KU_CMAP:
                out.append(c2)
            elif c2.isascii() and c2.isalnum():
                out.append(c2)
            # anything else is dropped
    t = "".join(out)
    while "  " in t:
        t = t.replace("  ", " ")
    return t.strip(" \u060c")


def arabic_only(txt):
    """keep only characters the Arabic font can draw (for pure-Arabic lines)"""
    return "".join(c for c in sanitize(txt) if ord(c) in _KU_CMAP or c == " ").strip()


def _runs(txt):
    out = []
    for ch in txt:
        if ch == " " and out:          # a space belongs to the run before it, so Latin words keep their gap
            out[-1][0] += ch
            continue
        lat = ch.isascii() and ch.isalnum()
        if out and out[-1][1] == lat:
            out[-1][0] += ch
        else:
            out.append([ch, lat])
    return out


def _width(dr, txt, far, flat):
    return sum(dr.textlength(t, font=(flat if lat else far)) for t, lat in _runs(txt))


def draw_rtl(dr, x_right, y, txt, far, flat, fill):
    x = x_right
    for t, lat in _runs(txt):
        f = flat if lat else far
        w = dr.textlength(t, font=f)
        dr.text((x - w, y), t, font=f, fill=fill)
        x -= w
    return x


def wrap(dr, txt, far, flat, maxw):
    words = txt.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if _width(dr, t, far, flat) <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def illustration(w, h, cat, acc, seed=0):
    """generated illustrative panel: category motif, clearly a graphic not a photo"""
    im = Image.new("RGB", (w, h), (14, 22, 38))
    dr = ImageDraw.Draw(im)
    a = hexrgb(acc)
    # vertical gradient wash
    for y in range(h):
        t = y / h
        dr.line([(0, y), (w, y)], fill=(int(14 + a[0]*0.18*t), int(22 + a[1]*0.18*t), int(38 + a[2]*0.18*t)))
    cx, cy = w // 2, h // 2
    # soft rings
    step = 26 + (seed % 5) * 7
    for r in range(int(w*0.42) - (seed % 3) * 12, 20, -step):
        dr.ellipse([cx-r, cy-r, cx+r, cy+r], outline=(a[0], a[1], a[2]), width=2)

    def line(pts, width=10, fill=a):
        dr.line(pts, fill=fill, width=width, joint="curve")

    if cat == "اقتصاد":
        # bar chart + trend
        for i, bh in enumerate([0.22, 0.34, 0.28, 0.44, 0.58]):
            x = cx - 130 + i*56
            dr.rounded_rectangle([x, cy+120-bh*h*0.9, x+34, cy+120], radius=8, fill=(255, 255, 255))
        line([(cx-140, cy-70), (cx-60, cy-20), (cx+20, cy-55), (cx+120, cy-120)], 12, a)
    elif cat == "سياسة":
        # dome + columns
        dr.pieslice([cx-150, cy-130, cx+150, cy+170], 180, 360, fill=(255, 255, 255))
        dr.rectangle([cx-160, cy+20, cx+160, cy+42], fill=(255, 255, 255))
        for i in range(4):
            x = cx - 120 + i*80
            dr.rectangle([x, cy+42, x+26, cy+140], fill=(255, 255, 255))
        dr.rectangle([cx-170, cy+140, cx+170, cy+164], fill=(255, 255, 255))
    elif cat == "عالمي" or cat == "عربي":
        # globe
        dr.ellipse([cx-130, cy-130, cx+130, cy+130], outline=(255, 255, 255), width=10)
        dr.arc([cx-130, cy-130, cx+130, cy+130], 90, 270, fill=(255, 255, 255), width=10)
        line([(cx, cy-130), (cx, cy+130)], 8, (255, 255, 255))
        for yy in (-70, 0, 70):
            ww = int((130**2 - yy**2) ** 0.5)
            line([(cx-ww, cy+yy), (cx+ww, cy+yy)], 7, (255, 255, 255))
    elif cat == "رياضة":
        dr.ellipse([cx-120, cy-120, cx+120, cy+120], outline=(255, 255, 255), width=12)
        for ang in (0, 72, 144, 216, 288):
            import math
            x = cx + 70*math.cos(math.radians(ang)); y = cy + 70*math.sin(math.radians(ang))
            line([(cx, cy), (x, y)], 8, (255, 255, 255))
    elif cat == "تكنولوجيا":
        dr.rounded_rectangle([cx-110, cy-110, cx+110, cy+110], radius=18, outline=(255, 255, 255), width=10)
        dr.rounded_rectangle([cx-45, cy-45, cx+45, cy+45], radius=8, fill=(255, 255, 255))
        for i in range(-1, 2):
            line([(cx+i*70, cy-140), (cx+i*70, cy-110)], 8, (255, 255, 255))
            line([(cx+i*70, cy+110), (cx+i*70, cy+140)], 8, (255, 255, 255))
    elif cat == "صحة":
        dr.rectangle([cx-40, cy-130, cx+40, cy+130], fill=(255, 255, 255))
        dr.rectangle([cx-130, cy-40, cx+130, cy+40], fill=(255, 255, 255))
    elif cat == "فن":
        # clapper board
        dr.rounded_rectangle([cx-140, cy-70, cx+140, cy+120], radius=10, fill=(255, 255, 255))
        dr.polygon([(cx-140, cy-70), (cx+140, cy-70), (cx+110, cy-140), (cx-170, cy-140)], fill=(255, 255, 255))
        for i in range(4):
            x = cx - 150 + i*80
            dr.polygon([(x, cy-140), (x+34, cy-140), (x+58, cy-70), (x+24, cy-70)], fill=a)
    else:
        dr.ellipse([cx-110, cy-110, cx+110, cy+110], outline=(255, 255, 255), width=10)
    return im


logo = Image.open("/tmp/gen/site/assets/logo.png").convert("RGBA")


FORCE = os.environ.get("FORCE_CARDS") == "1"


def story_card(cat, chiplabel, title, out_path, real_path=None, seed=0, ai_path=None):
    """1200x630 story card. Real event photo when we have one, else a varied category illustration."""
    if not FORCE and os.path.exists(out_path) and os.path.exists("/tmp/gen/site/assets/thumb/" + os.path.basename(out_path).replace(".png", ".jpg")):
        return
    acc = COL.get(cat, "#475569")
    im = Image.new("RGB", (W, H), (11, 18, 32))
    dr = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        dr.line([(0, y), (W, y)], fill=(int(11+8*t), int(18+9*t), int(32+12*t)))
    dr.rectangle([0, 0, W, 12], fill=hexrgb(acc))
    dr.rectangle([0, H-88, W, H], fill=(17, 25, 42))

    photo = real_path if (real_path and os.path.exists(real_path)) else (ai_path if (ai_path and os.path.exists(ai_path)) else None)
    has_photo = bool(photo)
    if has_photo:
        try:
            ph = Image.open(photo).convert("RGB").resize((W, H), Image.LANCZOS)
            im.paste(ph, (0, 0))
            # dark wash so white Arabic text stays readable over any photo
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            od = ImageDraw.Draw(ov)
            for x in range(W):
                a = 0
                if x > 380:
                    a = int(min(232, (x - 380) / (W - 380) * 250))
                od.line([(x, 0), (x, H)], fill=(9, 15, 28, a))
            for y in range(H):
                if y > 470:
                    od.line([(0, y), (W, y)], fill=(9, 15, 28, min(200, int((y - 470) / 160 * 200))))
            im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
            dr = ImageDraw.Draw(im)
        except Exception:
            has_photo = False
    if not has_photo:
        # no photo at all: keep it clean, colour block on the left, no illustration
        dr.rounded_rectangle([40, 78, 510, 508], radius=18, fill=(18 + (seed % 7) * 3, 26, 44))
        dr.rectangle([40, 78, 46, 508], fill=hexrgb(acc))

    right = W - 44
    dr.rounded_rectangle([right-98, 38, right, 136], radius=22, fill=(255, 255, 255))
    lg = logo.resize((88, 88), Image.LANCZOS)
    im.paste(lg, (right-93, 43), lg)
    dr.text((right-104, 88), "الخبر دلوقتي", font=ImageFont.truetype(KU_XB, 34),
            fill=(255, 255, 255), anchor="rm", direction="rtl", language="ar")
    dr.text((right-104, 124), "NEWS NOW", font=ImageFont.truetype(LAT, 20),
            fill=(201, 162, 39), anchor="rm")

    fchip = ImageFont.truetype(KU_M, 26)
    label = arabic_only(chiplabel)
    tw = dr.textlength(label, font=fchip, direction="rtl", language="ar")
    dr.rounded_rectangle([right-tw-36, 156, right, 206], radius=10, fill=hexrgb(acc))
    dr.text((right-18, 181), label, font=fchip, fill=(255, 255, 255),
            anchor="rm", direction="rtl", language="ar")

    fh = ImageFont.truetype(KU_XB, 52)
    flat_h = ImageFont.truetype(LAT, 44)
    maxw = right - (540 if not has_photo else 470)
    ttl = sanitize(title)
    lines = wrap(dr, ttl, fh, flat_h, maxw)[:4]
    sp = 84
    if len(lines) > 3:
        fh = ImageFont.truetype(KU_XB, 42)
        flat_h = ImageFont.truetype(LAT, 36)
        lines = wrap(dr, ttl, fh, flat_h, maxw)[:4]
        sp = 80
    block = len(lines) * sp
    y = (214 if sp > 74 else 240) + max(0, (280 - block) // 2)
    for ln in lines:
        draw_rtl(dr, right, y, ln, fh, flat_h, (255, 255, 255))
        y += sp

    cap = ""
    if photo:
        cap = "صورة من الحدث" if (real_path and os.path.exists(real_path)) else "صورة مولّدة بالذكاء الاصطناعي"
    if cap:
        fc = ImageFont.truetype(KU_M, 21)
        wcap = dr.textlength(cap, font=fc, direction="rtl", language="ar")
        dr.text((44 + wcap, H-52), cap, font=fc, fill=(205, 213, 226),
                anchor="rs", direction="rtl", language="ar")
    dr.text((W-44, H-52), "mostafa-news.pages.dev", font=ImageFont.truetype(LAT, 20),
            fill=(150, 160, 180), anchor="ra")

    im.save(out_path, optimize=True)
    os.makedirs("/tmp/gen/site/assets/thumb", exist_ok=True)
    im.resize((480, 252), Image.LANCZOS).save(
        "/tmp/gen/site/assets/thumb/" + os.path.basename(out_path).replace(".png", ".jpg"),
        "JPEG", quality=72, optimize=True)


# ---------- homepage + world OG cards: same layout as story cards ----------
def site_card(path, kicker, title, sub, foot, cat, acc):
    im = Image.new("RGB", (W, H), (11, 18, 32))
    dr = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        dr.line([(0, y), (W, y)], fill=(int(11+8*t), int(18+9*t), int(32+12*t)))
    dr.rectangle([0, 0, W, 12], fill=hexrgb(acc))
    dr.rectangle([0, H-88, W, H], fill=(17, 25, 42))

    pw, ph = 470, 430
    im.paste(illustration(pw, ph, cat, acc), (40, 78))
    dr.rectangle([40, 78, 40+pw, 78+ph], outline=(60, 72, 96), width=2)
    dr.text((40+pw//2, 78+ph+16), "رسم توضيحي", font=ImageFont.truetype(KU_M, 22),
            fill=(150, 162, 184), anchor="ma", direction="rtl", language="ar")

    right = W - 44
    dr.rounded_rectangle([right-98, 38, right, 136], radius=22, fill=(255, 255, 255))
    lg = logo.resize((88, 88), Image.LANCZOS)
    im.paste(lg, (right-93, 43), lg)
    dr.text((right-104, 88), "الخبر دلوقتي", font=ImageFont.truetype(KU_XB, 34),
            fill=(255, 255, 255), anchor="rm", direction="rtl", language="ar")
    dr.text((right-104, 124), "NEWS NOW", font=ImageFont.truetype(LAT, 20),
            fill=(201, 162, 39), anchor="rm")

    fchip = ImageFont.truetype(KU_M, 26)
    lab = arabic_only(kicker)
    tw = dr.textlength(lab, font=fchip, direction="rtl", language="ar")
    dr.rounded_rectangle([right-tw-36, 156, right, 206], radius=10, fill=hexrgb(acc))
    dr.text((right-18, 181), lab, font=fchip, fill=(255, 255, 255),
            anchor="rm", direction="rtl", language="ar")

    fh = ImageFont.truetype(KU_XB, 54); flat_h = ImageFont.truetype(LAT, 46)
    lines = wrap(dr, sanitize(title), fh, flat_h, right-540)[:3]
    y = 236
    for ln in lines:
        draw_rtl(dr, right, y, ln, fh, flat_h, (255, 255, 255))
        y += 84

    y += 14
    fs = ImageFont.truetype(KU_M, 27)
    words, cur, slines = arabic_only(sub).split(), "", []
    for wd in words:
        t2 = (cur + " " + wd).strip()
        if dr.textlength(t2, font=fs, direction="rtl", language="ar") <= right-540:
            cur = t2
        else:
            if cur:
                slines.append(cur)
            cur = wd
    if cur:
        slines.append(cur)
    for ln in slines[:2]:
        dr.text((right, y+4), ln, font=fs, fill=(170, 182, 202),
                anchor="ra", direction="rtl", language="ar")
        y += 38

    ff = ImageFont.truetype(KU_M, 24)
    dr.text((44, H-42), arabic_only(foot), font=ff, fill=(190, 200, 216),
            anchor="ls", direction="rtl", language="ar")
    dr.text((W-44, H-52), "mostafa-news.pages.dev", font=ImageFont.truetype(LAT, 20),
            fill=(140, 152, 174), anchor="ra")
    im.save(path, optimize=True)


n = 0
for s in d["stories"]:
    _id = sid(s)
    story_card(s["cat"], s["cat"] + (("، " + s["country"]) if s.get("country") else ""),
               s["ar"]["title"], "/tmp/gen/site/assets/og/" + _id + ".png",
               real_path="/tmp/gen/site/assets/real/%s.jpg" % _id,
               seed=int(_id[:4], 16),
               ai_path="/tmp/gen/site/assets/ai/%s.jpg" % _id)
    n += 1
print("og images:", n)

if os.path.exists("/tmp/gen/archive.json"):
    arch = json.load(open("/tmp/gen/archive.json", encoding="utf-8"))
    for a in arch:
        story_card(a["cat"], a["label"], a["title"], "/tmp/gen/site/assets/og/" + a["id"] + ".png",
                   real_path="/tmp/gen/site/assets/real/%s.jpg" % a["id"],
                   seed=int(a["id"][:4], 16),
                   ai_path="/tmp/gen/site/assets/ai/%s.jpg" % a["id"])
    print("archive cards:", len(arch))

nsrc = len({s["src"] for s in d["stories"]})
site_card("/tmp/gen/site/assets/og.png",
          "أخبار عربية وعالمية",
          "أهم الأخبار الآن",
          "لحظة بلحظة، مؤكدة ومترجمة للعربي.",
          f"{len(d['stories'])} خبر الآن",
          "عالمي", "#c9a227")
site_card("/tmp/gen/site/assets/og-world.png",
          "عالمي، يهم مصر",
          "أخبار العالم",
          "الشحن والطاقة والمنطقة وأخبار تهم مصر.",
          "مترجمة للعربي",
          "عالمي", "#7c3aed")
print("site cards ok")
