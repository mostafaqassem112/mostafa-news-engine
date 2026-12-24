#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex and friends) about our pages.

Only real, indexable URLs are sent: the core pages and our own rewritten
stories (from the sitemap). Batches of 100 with a status line per batch.
"""
import json
import re
import time
import urllib.request

BASE = "https://mostafa-news.pages.dev"
KEY = open("indexnow-key.txt").read().strip()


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


def main():
    core = [BASE + "/", BASE + "/prices", BASE + "/archive", BASE + "/about"]
    try:
        xml = get(BASE + "/news-sitemap.xml")
        urls = re.findall(r"<loc>([^<]+)</loc>", xml)
    except Exception as e:  # noqa: BLE001
        print("news sitemap unreadable:", e)
        urls = []
    all_urls = []
    for u in core + urls:
        if u not in all_urls:
            all_urls.append(u)
    sent = 0
    for i in range(0, len(all_urls), 100):
        batch = all_urls[i:i + 100]
        try:
            code = post(batch)
            print("indexnow batch", i // 100 + 1, "->", code, len(batch), "urls")
            sent += len(batch)
        except Exception as e:  # noqa: BLE001
            print("indexnow batch", i // 100 + 1, "failed:", e)
        time.sleep(1)
    print("indexnow total sent:", sent)


if __name__ == "__main__":
    main()
