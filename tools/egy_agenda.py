#!/usr/bin/env python3
"""Daily Egyptian agenda: pull candidate headlines from the official sources
that answer a script, so the newsroom starts from a list instead of zero."""
import re, datetime, urllib.request

SOURCES = [
    ("مجلس الوزراء", "https://www.cabinet.gov.eg/"),
    ("وزارة الخارجية", "https://www.mfa.gov.eg/"),
    ("السياحة والآثار", "https://egymonuments.gov.eg/"),
    ("الطيران المدني", "https://civilaviation.gov.eg/"),
    ("الشباب والرياضة", "https://www.emys.gov.eg/"),
    ("البورصة المصرية", "https://www.egx.com.eg/en/homepage.aspx"),
    ("الجهاز المركزي للإحصاء", "https://www.capmas.gov.eg/"),
    ("هيئة الاستثمار", "https://www.gafi.gov.eg/"),
    ("محافظة القاهرة", "https://www.cairo.gov.eg/"),
    ("محافظة الجيزة", "http://www.giza.gov.eg/"),
    ("وزارة الكهرباء", "http://www.moee.gov.eg/"),
    ("جامعة القاهرة", "https://cu.edu.eg/"),
    ("جامعة الإسكندرية", "https://alexu.edu.eg/"),
    ("الأزهر الشريف", "https://www.azhar.eg/"),
    ("دار الإفتاء", "https://www.dar-alifta.org/"),
]

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36"
STOP = re.compile(r"^(اتصل|من نحن|الرئيسية|تسجيل|دخول|المزيد|اقرأ|شاهد|فيديو|صور|خدمات|خريطة|بحث|English|عربي|تحميل|سياسة|شروط)")

def clean(t):
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", t).strip(" ·-–|")

def headlines(html):
    out = []
    for m in re.finditer(r"<a[^>]*href=[\"']([^\"']+)[\"'][^>]*>(.*?)</a>", html, re.S | re.I):
        href, inner = m.group(1), m.group(2)
        txt = clean(inner)
        if not (25 <= len(txt) <= 130):
            continue
        if len(re.findall(r"[\u0600-\u06FF]", txt)) < 12:
            continue
        if STOP.match(txt):
            continue
        out.append((txt, href))
    return out

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ar,en;q=0.8"})
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read()
    for enc in ("utf-8", "cp1256", "windows-1256", "latin-1"):
        try:
            return raw.decode(enc)
        except Exception:
            continue
    return raw.decode("utf-8", "ignore")

def main():
    day = datetime.datetime.now().strftime("%Y-%m-%d")
    lines = []
    total = 0
    seen = set()
    for name, url in SOURCES:
        try:
            items = headlines(fetch(url))
        except Exception as e:
            lines.append("## %s — تعذّر (%s)" % (name, str(e)[:50]))
            lines.append("")
            continue
        keep = []
        for txt, href in items:
            key = txt[:60]
            if key in seen:
                continue
            seen.add(key)
            keep.append((txt, href))
            if len(keep) >= 8:
                break
        total += len(keep)
        lines.append("## %s — %d عنوان" % (name, len(keep)))
        for txt, href in keep:
            if href.startswith("/"):
                base = re.match(r"(https?://[^/]+)", url)
                href = (base.group(1) if base else "") + href
            lines.append("- %s" % txt)
            lines.append("  %s" % href)
        lines.append("")
    head = ["# أجندة الأخبار المصرية — %s" % day, "",
            "إجمالي العناوين: %d — اتسحبت %s" % (total, datetime.datetime.now().strftime("%H:%M")), ""]
    path = "/downloads/news/agenda-%s.md" % day
    open(path, "w", encoding="utf-8").write("\n".join(head + lines))
    print("wrote", path, "| headlines:", total)

if __name__ == "__main__":
    main()
