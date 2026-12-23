#!/usr/bin/env python3
"""Live gold and currency prices for the site.

Gold: two independent Egyptian market sources, parsed every run.
Currency: open exchange-rate feed (EGP base) — labelled as market rate.
Nothing is hardcoded: if a source fails we keep the last good value and mark
the page with the time it was actually read.
"""
import json
import os
import re
import time
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (compatible; alkhabar-prices/1.0)"}
OUT = "/tmp/gen/prices.json"
LAST = "/tmp/gen/prices-last.json"
REPO_LAST = os.path.join(os.environ.get("GITHUB_WORKSPACE", "/tmp/mne"), "prices-last.json")


def get(url, timeout=25):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read().decode("utf-8", "ignore")


def flat(html):
    t = re.sub(r"<[^>]+>", " ", html)
    return re.sub(r"\s+", " ", t)


def num(s):
    s = s.replace(",", "").replace("٬", "").strip()
    try:
        return float(s)
    except ValueError:
        return None


def isagha():
    t = flat(get("https://www.isagha.com/"))
    out = {}
    for key, label in (("24", "عيار 24"), ("21", "عيار 21"), ("18", "عيار 18"), ("pound", "جنيه ذهب")):
        m = re.search(label + r"\s+([\d.,]+)\s+([\d.,]+)", t)
        if m:
            a, b = num(m.group(1)), num(m.group(2))
            if a and b:
                out[key] = (min(a, b), max(a, b))
    return out


def goldrate():
    t = flat(get("https://goldrateegypt.com/"))
    out = {}
    for key, label in (("24", r"عيار 24\s*\(عالمي\)"), ("21", r"عيار 21\s*\(عالمي\)"), ("18", r"عيار 18\s*\(عالمي\)"), ("pound", r"الجنيه الذهب\s*\(عالمي\)")):
        m = re.search(label + r"\s+([\d.,]+)", t)
        if m:
            v = num(m.group(1))
            if v:
                out[key] = (v, v)
    if "18" not in out:
        m = re.search(r"عيار 18\s+([\d.,]+)", t)
        if m and num(m.group(1)):
            out["18"] = (num(m.group(1)), num(m.group(1)))
    return out


def fx():
    d = json.loads(get("https://open.er-api.com/v6/latest/EGP"))
    r = d.get("rates") or {}
    out = {}
    for code in ("USD", "EUR", "SAR", "AED"):
        v = r.get(code)
        if v:
            out[code] = round(1 / v, 2)   # 1 unit of currency in EGP
    return out, d.get("time_last_update_utc", ""), d.get("time_last_update_unix")


def merge(a, b):
    keys = set(a) | set(b)
    out = {}
    for k in keys:
        vals = [v for v in (a.get(k), b.get(k)) if v]
        if not vals:
            continue
        lows = [v[0] for v in vals]
        highs = [v[1] for v in vals]
        out[k] = {"low": round(min(lows), 2), "high": round(max(highs), 2),
                  "sources": {name: list(v) for name, v in (("isagha", a.get(k)), ("goldrate", b.get(k))) if v}}
    return out


def main():
    now = int(time.time() * 1000)
    gold, notes = {}, []
    srcs = {}
    for name, fn in (("isagha", isagha), ("goldrate", goldrate)):
        try:
            srcs[name] = fn()
            if not srcs[name]:
                notes.append(name + ": اتقرأ بس مفيش أرقام")
        except Exception as e:
            srcs[name] = {}
            notes.append(name + ": فشل الاتصال")
            print("source failed", name, e)

    gold = merge(srcs.get("isagha", {}), srcs.get("goldrate", {}))
    rates, fx_ts, fx_ts_unix = {}, "", None
    try:
        rates, fx_ts, fx_ts_unix = fx()
    except Exception as e:
        notes.append("fx: فشل الاتصال")
        print("fx failed", e)

    data = {"read_at": now, "gold": gold, "fx": rates, "fx_updated": fx_ts,
            "fx_source_at": (int(fx_ts_unix) * 1000) if fx_ts_unix else None,
            "notes": notes}

    # keep the last good reading so a bad hour never shows a stale number as current
    prev = {}
    for path in (LAST, REPO_LAST):
        try:
            prev = json.load(open(path, encoding="utf-8"))
            break
        except Exception:
            continue
    if not gold and prev.get("gold"):
        data["gold"] = prev["gold"]
        data["stale_gold"] = True
        data["gold_read_at"] = prev.get("gold_read_at") or prev.get("read_at")
        data["gold_source_at"] = prev.get("gold_source_at")
    else:
        data["gold_read_at"] = now
    if not rates and prev.get("fx"):
        data["fx"] = prev["fx"]
        data["stale_fx"] = True
        data["fx_read_at"] = prev.get("fx_read_at") or prev.get("read_at")
        data["fx_source_at"] = prev.get("fx_source_at")
    else:
        data["fx_read_at"] = now

    os.makedirs("/tmp/gen", exist_ok=True)
    json.dump(data, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(data, open(LAST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    try:
        json.dump(data, open(REPO_LAST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    except Exception:
        pass
    print("prices:", {k: (v["low"], v["high"]) for k, v in data["gold"].items()}, data["fx"], data["notes"])


if __name__ == "__main__":
    main()
