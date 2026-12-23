#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex and friends) about the pages in our sitemap."""
import json
import re
import urllib.request

KEY = open("indexnow-key.txt").read().strip()
try:
    xml = urllib.request.urlopen("https://mostafa-news.pages.dev/sitemap.xml", timeout=20).read().decode()
    urls = re.findall(r"<loc>([^<]+)</loc>", xml)[:500]
    body = json.dumps({
        "host": "mostafa-news.pages.dev",
        "key": KEY,
        "keyLocation": "https://mostafa-news.pages.dev/%s.txt" % KEY,
        "urlList": urls,
    }).encode()
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=body,
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    r = urllib.request.urlopen(req, timeout=20)
    print("indexnow", r.status, len(urls), "urls")
except Exception as e:
    print("indexnow failed:", e)
