import json, os, hashlib, io, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

d = json.load(open("/tmp/gen/feed.json", encoding="utf-8"))
try:
    arch = json.load(open("/tmp/gen/archive.json", encoding="utf-8"))
except Exception:
    arch = []

REAL = "/tmp/gen/site/assets/real"
AI = "/tmp/gen/site/assets/ai"
os.makedirs(REAL, exist_ok=True)
os.makedirs(AI, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (compatible; news-card/1.0)"}
AI_BASE = os.environ.get("AI_BASE", "https://news-cron.mostafa-qassem112.workers.dev")
AI_KEY = os.environ.get("REBUILD_KEY", "")
if not AI_KEY:
    try:
        AI_KEY = open("/tmp/rebuild_key.txt").read().strip()
    except Exception:
        AI_KEY = ""


def cover(raw, out, q=82):
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    tw, th = 1200, 630
    w, h = im.size
    if w < 300 or h < 160:
        raise ValueError("too small")
    sc = max(tw / w, th / h)
    im = im.resize((int(w * sc + 0.5), int(h * sc + 0.5)), Image.LANCZOS)
    w, h = im.size
    im.crop(((w - tw) // 2, (h - th) // 2, (w - tw) // 2 + tw, (h - th) // 2 + th)).save(out, "JPEG", quality=q, optimize=True)


def get_real(item):
    sid, url = item
    out = os.path.join(REAL, sid + ".jpg")
    if not url or os.path.exists(out):
        return 0
    try:
        raw = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20).read(8_000_000)
        cover(raw, out)
        return 1
    except Exception:
        return -1


def ai_prompt(story):
    en = (story.get("en") or {}).get("title") or ""
    ar = (story.get("ar") or {}).get("title") or ""
    base = en if en and any(c.isascii() and c.isalpha() for c in en) else ar
    cat = story.get("cat") or ""
    style = {
        "رياضة": "sports news photograph, stadium, action",
        "اقتصاد": "financial news photograph, markets, trade, industry",
        "تكنولوجيا": "technology news photograph, data centre, chips, devices",
        "سياسة": "political news photograph, government building, press conference",
        "صحة": "health news photograph, hospital, medical",
        "عربي": "middle east news photograph, city, street",
        "عالمي": "world news photograph, city, landscape",
    }.get(cat, "news photograph")
    return "%s, %s, realistic photojournalism, natural light, no text, no watermark, no logos" % (base[:120], style)


AI_STOP = {"flag": False}


def get_ai(item):
    sid, prompt = item
    if AI_STOP["flag"]:
        return -2
    out = os.path.join(AI, sid + ".jpg")
    if os.path.exists(out):
        return 0
    q = urllib.parse.quote(prompt)
    url = "%s/gen?key=%s&prompt=%s" % (AI_BASE, AI_KEY, q)
    for attempt in range(2):
        try:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read(9_000_000)
            cover(raw, out, 78)
            return 1
        except Exception as e:
            body = ""
            try:
                body = e.read().decode("utf-8", "replace")[:300]
            except Exception:
                pass
            if "allocation" in body or "neurons" in body or "429" in str(e):
                AI_STOP["flag"] = True
                return -2
            continue
    return -1


def sid_of(s):
    return hashlib.md5(s["link"].encode()).hexdigest()[:10]


stories = d["stories"] + [a["s"] for a in arch if a.get("s")]
seen, uniq = set(), []
for s in stories:
    i = sid_of(s)
    if i in seen:
        continue
    seen.add(i)
    uniq.append(s)

def copy_local(item):
    sid, path = item
    out = os.path.join(REAL, sid + ".jpg")
    if not path or os.path.exists(out):
        return 0
    try:
        cover(open(path, "rb").read(), out)
        return 1
    except Exception:
        return -1


with ThreadPoolExecutor(max_workers=8) as ex:
    real = list(ex.map(get_real, [(sid_of(s), s.get("realImg", "")) for s in uniq]))
    loc = list(ex.map(copy_local, [(sid_of(s), s.get("manualImage", "")) for s in uniq if s.get("manualImage")]))
print("real: new", real.count(1), "| failed", -real.count(-1), "| cached", real.count(0))

need = []
for s in uniq:
    i = sid_of(s)
    if os.path.exists(os.path.join(REAL, i + ".jpg")):
        continue
    need.append((i, ai_prompt(s)))

with ThreadPoolExecutor(max_workers=4) as ex:
    gen = list(ex.map(get_ai, need))
print("ai: new", gen.count(1), "| failed", -gen.count(-1), "| cached", gen.count(0), "| needed", len(need))
