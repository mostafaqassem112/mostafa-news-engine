#!/usr/bin/env python3
"""Hourly gold/currency card, generated inside the site build.

Every build writes prices-<YYYYMMDD>-<HH>.jpg (4:5) and -sq.jpg into the
deployed site under /assets/social/, for the current Cairo hour, so the page
operator always has a card for the hour being posted. The date and hour come
from the build clock in Cairo, so it rolls over correctly at midnight.

Inputs (all produced by the same build):
  $CARD_BASE/prices.json            (prices.py)
  $CARD_BASE/fonts/{xb,m,lat}.ttf   (bundled in the repo)
  $CARD_BASE/site/assets/logo.png   (bundled in the repo)
"""
import datetime
import json
import os

from PIL import Image, ImageDraw, ImageFont

BASE = os.environ.get("CARD_BASE", "/tmp/gen")
KU_XB = BASE + "/fonts/xb.ttf"
KU_M = BASE + "/fonts/m.ttf"
LAT = BASE + "/fonts/lat.ttf"
LOGO = BASE + "/site/assets/logo.png"
NAVY = (11, 18, 32)
GOLD = (201, 162, 39)
W, H = 1080, 1350
try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo("Africa/Cairo")          # handles Egypt's DST switch, so midnight rolls over correctly
except Exception:                            # no tzdata on the runner: fall back to fixed EET
    TZ = datetime.timezone(datetime.timedelta(hours=2))


def now_cairo():
    """Build clock in Cairo. CARD_NOW (ISO) overrides it, for testing the midnight rollover."""
    raw = os.environ.get("CARD_NOW")
    if raw:
        dt = datetime.datetime.fromisoformat(raw)
        return dt if dt.tzinfo else dt.replace(tzinfo=TZ)
    return datetime.datetime.now(TZ)


def load():
    return json.load(open(BASE + "/prices.json", encoding="utf-8"))


def mixed(dr, y, parts, right=60, gap=10):
    """Draw parts right-to-left. Each part is (text, font, fill)."""
    x = W - right
    for text, font, fill in parts:
        w = dr.textlength(text, font=font)
        dr.text((x, y), text, font=font, fill=fill, anchor="ra")
        x -= w + gap
    return x


def ar(v):
    v = float(v)
    return "{:,.0f}".format(v) if v.is_integer() else "{:,.2f}".format(v)


def build(d, out, H=1350):
    S = H / 1350.0
    def Y(v):
        return int(round(v * S))
    def FS(v):
        return max(10, int(round(v * S)))
    im = Image.new("RGB", (W, H), NAVY)
    dr = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        dr.line([(0, y), (W, y)], fill=(int(NAVY[0] + 8 * t), int(NAVY[1] + 10 * t), int(NAVY[2] + 16 * t)))
    dr.rectangle([0, 0, W, 12], fill=GOLD)

    logo = Image.open(LOGO).convert("RGBA").resize((FS(86), FS(86)), Image.LANCZOS)
    im.paste(logo, (W - FS(86) - 44, Y(40)), logo)
    dr.text((W - FS(86) - 62, Y(70)), "الخبر دلوقتي", font=ImageFont.truetype(KU_XB, FS(36)), fill=(255, 255, 255),
            anchor="rm", direction="rtl", language="ar")
    dr.text((W - FS(86) - 62, Y(102)), "NEWS NOW", font=ImageFont.truetype(LAT, FS(18)), fill=GOLD, anchor="rm")

    dr.text((W - 60, Y(210)), "الذهب والعملات", font=ImageFont.truetype(KU_XB, FS(96)), fill=(255, 255, 255),
            anchor="rm", direction="rtl", language="ar")
    import datetime
    MON = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
    # date comes from the moment the card is generated (Cairo time), never from
    # the price reading, and a read time can never be in the future.
    now_dt = now_cairo()
    read_ms = min(int(d.get("gold_read_at") or 0), int(now_dt.timestamp() * 1000))
    dt = now_dt
    stamp = "%d %s" % (dt.day, MON[dt.month - 1])
    # hard guard: a card may only ever carry today's Cairo date
    assert dt.date() == now_cairo().date(), stamp
    rdt = datetime.datetime.fromtimestamp(read_ms / 1000, TZ)
    clock = "%02d:%02d" % (rdt.hour, rdt.minute)
    print("card generated at %s | price read at %s" % (now_dt.strftime("%Y-%m-%d %H:%M"), rdt.strftime("%H:%M")))
    fx_src = d.get("fx_source_at")
    fx_age = None
    fx_clock = clock
    if fx_src:
        fx_age = (read_ms - fx_src) / 60000.0
        fdt = datetime.datetime.fromtimestamp(min(fx_src, read_ms) / 1000, TZ)
        fx_clock = "%02d:%02d" % (fdt.hour, fdt.minute)
    dr.text((W - 60, Y(300)), "الأسعار بالجنيه المصري، " + stamp, font=ImageFont.truetype(KU_M, FS(34)), fill=(190, 200, 216),
            anchor="rm", direction="rtl", language="ar")

    frow = ImageFont.truetype(KU_M, FS(42))
    fval = ImageFont.truetype(LAT, FS(42))
    y = Y(380)
    rows = [("عيار ٢٤", d["gold"].get("24")), ("عيار ٢١", d["gold"].get("21")),
            ("عيار ١٨", d["gold"].get("18")), ("الجنيه الذهب", d["gold"].get("pound"))]
    for label, g in rows:
        if not g:
            continue
        val = ar(g["low"]) if g["low"] == g["high"] else "من " + ar(g["low"]) + " إلى " + ar(g["high"])
        dr.text((W - 60, y), label, font=frow, fill=(198, 208, 224), anchor="ra", direction="rtl", language="ar")
        dr.text((W - 420, y), val, font=fval, fill=(255, 255, 255), anchor="ra", direction="rtl", language="ar")
        dr.line([(60, y + Y(34)), (W - 60, y + Y(34))], fill=(40, 52, 74), width=1)
        y += Y(92)

    y += Y(20)
    fx = d.get("fx") or {}
    names = {"USD": "الدولار", "EUR": "اليورو", "SAR": "الريال السعودي", "AED": "الدرهم"}
    fsmall = ImageFont.truetype(KU_M, FS(26))
    fsmall_lat = ImageFont.truetype(LAT, FS(24))
    show_fx = bool(fx) and (fx_age is None or fx_age < 1440)
    if show_fx:
        for code in ("USD", "EUR", "SAR", "AED"):
            if code not in fx:
                continue
            dr.text((W - 60, y), names[code], font=frow, fill=(198, 208, 224), anchor="ra", direction="rtl", language="ar")
            dr.text((W - 420, y), ar(fx[code]), font=fval, fill=(255, 255, 255), anchor="ra", direction="rtl", language="ar")
            dr.line([(60, y + Y(34)), (W - 60, y + Y(34))], fill=(40, 52, 74), width=1)
            y += Y(82)
        if fx_src:
            src_same_day = (fdt.date() == now_dt.date())
            src_col = (150, 162, 182) if src_same_day else (232, 186, 104)
            mixed(dr, y + Y(4), [
                ("سعر المصدر", fsmall, (150, 162, 182)),
                (str(fdt.day), fsmall_lat, src_col),
                (MON[fdt.month - 1], fsmall, src_col),
                (fx_clock, fsmall_lat, src_col),
                ("آخر قراءة", fsmall, (150, 162, 182)),
                (clock, fsmall_lat, (150, 162, 182)),
            ])
        y += Y(40)
    elif fx:
        mixed(dr, y + Y(10), [
            ("أسعار العملات مش في الكارت — آخر سعر مصدر", fsmall, (160, 172, 192)),
            (fx_clock, fsmall_lat, (160, 172, 192)),
        ])
        y += Y(52)
    dr.rectangle([0, H - Y(96), W, H], fill=(17, 25, 42))
    dr.text((W - 44, H - Y(48)), "أسعار استرشادية بتتغير على مدار اليوم", font=ImageFont.truetype(KU_M, FS(28)),
            fill=(190, 200, 216), anchor="rm", direction="rtl", language="ar")
    ftxt = ImageFont.truetype(KU_M, FS(26))
    dr.text((44, H - Y(48)), "آخر قراءة", font=ftxt, fill=GOLD, anchor="lm", direction="rtl", language="ar")
    dr.text((44 + dr.textlength("آخر قراءة", font=ftxt) + 12, H - Y(48)), clock, font=ImageFont.truetype(LAT, FS(26)), fill=GOLD, anchor="lm")
    im.save(out, quality=92, optimize=True)
    print("wrote", out, im.size)
    if H == 1350:
        sq = out[:-4] + "-sq.jpg" if out.lower().endswith(".jpg") else out + "-sq.jpg"
        build(d, sq, H=1080)


def main():
    d = load()
    now = now_cairo()
    out_dir = BASE + "/site/assets/social"
    os.makedirs(out_dir, exist_ok=True)
    name = "prices-%s-%s" % (now.strftime("%Y%m%d"), now.strftime("%H"))
    build(d, out_dir + "/" + name + ".jpg")
    print("card:", name + ".jpg", "| cairo", now.strftime("%Y-%m-%d %H:%M"))


if __name__ == "__main__":
    main()
