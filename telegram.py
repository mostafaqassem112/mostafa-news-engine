#!/usr/bin/env python3
"""Post new stories from the site to the Telegram channel @lkhabar_now.
Runs after every build; posts only stories it has not posted before."""
import json, os, sys, datetime, urllib.request, hashlib

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
CHAT = os.environ.get("TELEGRAM_CHAT_ID", "@alkhabar_now").strip()
WS = os.environ.get("GITHUB_WORKSPACE", "/tmp/gen")
BASE = "https://mostafa-news.pages.dev"
STATE = os.path.join(WS, "tg-state.json")
ALT_STATE = "/tmp/gen/tg-state.json"   # build dir: survives a fresh checkout in CI
MAX_PER_RUN = 3

if not TOKEN:
    print("tg: no TELEGRAM_BOT_TOKEN, skipping")
    sys.exit(0)

feed = None
for p in ("/tmp/gen/feed.json", os.path.join(WS, "feed.json")):
    if os.path.exists(p):
        try:
            feed = json.load(open(p, encoding="utf-8"))
            break
        except Exception:
            feed = None
if not feed:
    print("tg: no feed.json, skipping")
    sys.exit(0)

state = {}
state = {}
for _p in (STATE, ALT_STATE):
    if os.path.exists(_p):
        try:
            _d = json.load(open(_p, encoding="utf-8"))
            if isinstance(_d, dict) and _d.get("posted"):
                state = _d
                break
        except Exception:
            pass
posted = state.get("posted", [])
seen = set(posted)

def sid(s):
    return hashlib.md5(str(s.get("link", "")).encode()).hexdigest()[:10]

def when(s):
    try:
        return int(s.get("ts") or 0)
    except Exception:
        return 0

stories = [s for s in feed.get("stories", []) if s.get("manual")]
stories.sort(key=when)  # oldest first so the channel reads in order

# never post backlog: stories older than FRESH_HOURS are marked as posted without sending
FRESH_HOURS = 6
now_ms = int(datetime.datetime.utcnow().timestamp() * 1000)
cutoff = now_ms - FRESH_HOURS * 3600 * 1000
stale = [s for s in stories if sid(s) not in seen and when(s) and when(s) < cutoff]
for s in stale:
    seen.add(sid(s))
    posted.append(sid(s))
if stale:
    print("tg: skipped %d old stories (older than %dh)" % (len(stale), FRESH_HOURS))

fresh = [s for s in stories if sid(s) not in seen][-MAX_PER_RUN:]
if not fresh:
    print("tg: nothing new")
    sys.exit(0)

def post(text):
    data = urllib.parse.urlencode({
        "chat_id": CHAT, "text": text, "disable_web_page_preview": "false",
    }).encode()
    req = urllib.request.Request("https://api.telegram.org/bot%s/sendMessage" % TOKEN, data=data)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

import urllib.parse
# --- duplicate guard: content hash + last post time, checked BEFORE sending ---
COOLDOWN_H = 12
recent_hashes = state.get("recent_hashes") or {}
now_ts = datetime.datetime.utcnow().timestamp()
def content_hash(s):
    t = str(s.get("ar", {}).get("title", "")).strip()
    m = str(s.get("ar", {}).get("summary", "")).strip()
    return hashlib.sha1((t + "|" + m).encode("utf-8")).hexdigest()[:16]
def on_cooldown(h):
    try:
        ts = float(recent_hashes.get(h))
    except Exception:
        return False
    return (now_ts - ts) < COOLDOWN_H * 3600
ok = 0
for s in fresh:
    title = str(s.get("ar", {}).get("title", "")).strip()
    summary = str(s.get("ar", {}).get("summary", "")).strip()
    link = BASE + "/s/" + sid(s)
    if not title:
        continue
    h = content_hash(s)
    if on_cooldown(h):
        print("tg: duplicate guard skipped:", title[:50])
        continue
    body = title
    if summary:
        body += "\n\n" + (summary[:240] + "…" if len(summary) > 240 else summary)
    body += "\n\n" + link
    try:
        res = post(body)
        if res.get("ok"):
            ok += 1
            seen.add(sid(s))
            posted.append(sid(s))
            recent_hashes[h] = now_ts
            print("tg posted:", title[:60])
        else:
            print("tg error:", json.dumps(res, ensure_ascii=False)[:200])
    except Exception as e:
        msg = ""
        try:
            msg = e.read().decode()[:200]
        except Exception:
            pass
        print("tg failed:", e, msg)

state["posted"] = posted[-400:]
cut = now_ts - 72 * 3600
state["recent_hashes"] = {k: v for k, v in recent_hashes.items() if float(v) >= cut}
state["last_run"] = datetime.datetime.utcnow().isoformat()
for _p in (STATE, ALT_STATE):
    try:
        os.makedirs(os.path.dirname(_p) or ".", exist_ok=True)
        json.dump(state, open(_p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    except Exception as e:
        print("tg state write failed:", _p, e)
print("tg: posted %d of %d new" % (ok, len(fresh)))
