#!/usr/bin/env python3
"""OneSignal digest push: one message a day at 20:00 Cairo, never one per story.
Urgent pushes stay a human decision (dashboard), per the newsroom rule."""
import json, os, sys, datetime, urllib.request

APP = os.environ.get("ONESIGNAL_APP_ID", "5d9cd62a-17c0-41e8-8a2f-882c61294f8f")
KEY = os.environ.get("ONESIGNAL_REST_KEY", "").strip()
WS = os.environ.get("GITHUB_WORKSPACE", "/tmp/gen")
BASE = "https://mostafa-news.pages.dev"
STATE = os.path.join(WS, "push-state.json")

try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo("Africa/Cairo")
except Exception:
    TZ = None

now = datetime.datetime.now(TZ) if TZ else datetime.datetime.utcnow()
today = now.strftime("%Y-%m-%d")

if not KEY:
    print("push: no ONESIGNAL_REST_KEY set, skipping")
    sys.exit(0)
if now.hour != 20:
    print("push: not the 20:00 Cairo hour (%02d:%02d), skipping" % (now.hour, now.minute))
    sys.exit(0)

state = {}
if os.path.exists(STATE):
    try:
        state = json.load(open(STATE, encoding="utf-8"))
    except Exception:
        state = {}
if state.get("digest") == today:
    print("push: digest already sent for", today)
    sys.exit(0)

stories = []
for p in ("/tmp/gen/manual.json", os.path.join(WS, "manual.json")):
    if os.path.exists(p):
        try:
            stories = json.load(open(p, encoding="utf-8"))
            break
        except Exception:
            stories = []

def when(s):
    raw = str(s.get("published_at") or s.get("ts") or "")
    try:
        d = datetime.datetime.fromisoformat(raw.replace("Z", "+00:00"))
    except Exception:
        return None
    if TZ and d.tzinfo:
        return d.astimezone(TZ)
    return d

todays = [s for s in stories if (when(s) and when(s).strftime("%Y-%m-%d") == today)]
if not todays:
    print("push: no stories published today, skipping")
    sys.exit(0)
todays.sort(key=lambda s: (when(s) or now), reverse=True)
top = todays[:3]
titles = " · ".join(str(s.get("title_ar", "")).strip() for s in top if str(s.get("title_ar", "")).strip())
if not titles:
    print("push: no titles, skipping")
    sys.exit(0)
body = "أهم أخبار النهاردة: " + titles
if len(body) > 175:
    body = body[:172].rstrip() + "…"

payload = {
    "app_id": APP,
    "included_segments": ["Subscribed Users"],
    "headings": {"en": "أهم أخبار النهاردة", "ar": "أهم أخبار النهاردة"},
    "contents": {"en": body, "ar": body},
    "url": BASE + "/",
    "chrome_web_icon": BASE + "/assets/logo-192.png",
    "chrome_web_badge": BASE + "/assets/logo-192.png",
}

req = urllib.request.Request(
    "https://api.onesignal.com/notifications",
    data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
    headers={"Content-Type": "application/json; charset=utf-8", "Authorization": "Key " + KEY},
    method="POST",
)
try:
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.load(r)
    print("push sent:", json.dumps(res, ensure_ascii=False)[:400])
except Exception as e:
    body_err = ""
    try:
        body_err = e.read().decode()[:400]
    except Exception:
        pass
    print("push failed:", e, body_err)
    sys.exit(0)   # never break the build over a notification

state["digest"] = today
state["last_push"] = {"ts": now.isoformat(), "stories": len(top), "body": body}
try:
    json.dump(state, open(STATE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
except Exception as e:
    print("state write failed:", e)
