// Merge hand-written stories from manual.json into feed.json (they survive every build).
const fs = require("fs");
const crypto = require("crypto");
const FEED = "/tmp/gen/feed.json";
const MANUAL = "/tmp/gen/manual.json";
if (!fs.existsSync(MANUAL)) { console.log("no manual.json"); process.exit(0); }
let list;
try { list = JSON.parse(fs.readFileSync(MANUAL, "utf8")); } catch (e) { console.error("manual.json invalid JSON:", e.message); process.exit(1); }
if (!Array.isArray(list)) list = [list];
const d = JSON.parse(fs.readFileSync(FEED, "utf8"));
const norm = s => String(s || "").replace(/[^\p{L}\p{N} ]/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const have = new Set(d.stories.map(s => norm(s.ar.title)));
const added = [];
for (const m of list) {
  if (!m || !m.title_ar) continue;
  const key = norm(m.title_ar);
  if (have.has(key)) continue;
  const id = m.id ? String(m.id).replace(/[^a-z0-9-]/gi, "") : crypto.createHash("md5").update(key).digest("hex").slice(0, 10);
  const link = "manual:" + id;
  const ts = m.ts ? Date.parse(m.ts) : Date.now();
  const img = String(m.image || "");
  added.push({
    link, src: "الخبر دلوقتي", lang: "ar", ts: isNaN(ts) ? Date.now() : ts,
    cat: m.cat || "أخبار", country: m.country || "", score: 999, manual: true,
    verifiedBy: ["الخبر دلوقتي"], verifiedAt: Date.now(), matches: 1,
    world: !!(m.country && m.country !== "مصر"),
    realImg: /^https?:/i.test(img) ? img : "",
    manualImage: /^file:/i.test(img) ? img.slice(5) : "",
    realVideo: "", hasRealMedia: /^https?:/i.test(img),
    ar: { title: m.title_ar, summary: m.summary_ar || "", body: m.body_ar || "" },
    en: { title: m.title_en || m.title_ar, summary: m.summary_en || "", body: m.body_en || "" },
  });
  have.add(key);
}
d.stories = added.concat(d.stories);
fs.writeFileSync(FEED, JSON.stringify(d, null, 1));
console.log("manual stories:", added.length, "| total:", d.stories.length);
