#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex and friends) about NEW pages only.

Changed 2 Jan 2027 (decision by main): the old version re-sent the same core
pages + news-sitemap URLs on every build (~every 5 minutes, 11-13k URLs a day),
which is noise for the engines. Now we keep a set of URLs already sent and only
submit the ones that are new since the last successful run.
"""
import json
import os
import re
import time
import urllib.request

BASE = "https://mostafa-news.pages.dev"
HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.environ.get("GITHUB_WORKSPACE", HERE)
KEY = open(os.path.join(WS, "indexnow-key.txt")).read().strip()
STATE_REPO = os.path.join(WS, "indexnow-sent.json")
STATE_GEN = "/tmp/gen/indexnow-sent.json"
MAX_KEEP = 4000


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; alkhabar-indexnow/1.0)"})
    return urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "ignore")


def post(urls):
    body = json.dumps({
        "host": "mostafa-news.pages.dev",
        "key": KEY,
        "keyLocation": "%s/%s.txt" % (BASE, KEY),
        "urlList": urls,
    }).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body,
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    return urllib.request.urlopen(req, timeout=25).status


def load_sent():
    for path in (STATE_REPO, STATE_GEN):
        try:
            data = json.load(open(path, encoding="utf-8"))
            return list(data.get("sent") or [])
        except Exception:  # noqa: BLE001
            continue
    return []


def save_sent(urls):
    urls = urls[-MAX_KEEP:]
    payload = {"sent": urls, "updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    for path in (STATE_GEN, STATE_REPO):
        try:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            json.dump(payload, open(path, "w", encoding="utf-8"), ensure_ascii=False)
        except Exception as e:  # noqa: BLE001
            print("state write failed", path, type(e).__name__)


def main():
    core = [BASE + "/", BASE + "/prices", BASE + "/archive", BASE + "/about"]
    urls = []
    for sm in ("/news-sitemap.xml", "/sitemap.xml"):
        try:
            xml = get(BASE + sm)
            for loc in re.findall(r"<loc>([^<]+)</loc>", xml):
                if loc not in urls:
                    urls.append(loc)
        except Exception as e:  # noqa: BLE001
            print("sitemap unreadable:", sm, e)
    candidates = []
    for u in core + urls:
        if u not in candidates:
            candidates.append(u)

    sent = load_sent()
    seen = set(sent)
    new = [u for u in candidates if u not in seen]
    if not new:
        print("indexnow: nothing new (%d urls already sent)" % len(candidates))
        return

    delivered = []
    for i in range(0, len(new), 100):
        batch = new[i:i + 100]
        try:
            code = post(batch)
            print("indexnow batch", i // 100 + 1, "->", code, len(batch), "urls")
            if code in (200, 202):
                delivered.extend(batch)
        except Exception as e:  # noqa: BLE001
            print("indexnow batch", i // 100 + 1, "failed:", e)
        time.sleep(1)

    if delivered:
        save_sent(sent + delivered)
    print("indexnow: submitted", len(delivered), "new urls of", len(candidates))


if __name__ == "__main__":
    main()
