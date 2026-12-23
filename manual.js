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
const haveUrl = new Set(d.stories.map(s => String(s.link || "").toLowerCase()));
let arch = [];
try { arch = JSON.parse(fs.readFileSync("/tmp/gen/archive.json", "utf8")); } catch (e) {}
arch.forEach(a => { if (a && a.title) have.add(norm(a.title)); if (a && a.sourceUrl) haveUrl.add(String(a.sourceUrl).toLowerCase()); });
const added = [];
for (const m of list) {
  if (!m) continue;
  // accept the newsroom's field names and the older ones
  const titleAr = m.title_ar || m.title || "";
  const excerpt = m.excerpt_ar || m.summary_ar || m.excerpt || "";
  const bodyAr = m.body_ar || m.body || "";
  const titleEn = m.title_en || m.titleEn || "";
  const excerptEn = m.summary_en || m.excerpt_en || "";
  const img = String(m.image_url || m.image || "");
  const sourceUrl = String(m.source_url || "");
  const sourceName = String(m.source_name || "");
  if (!titleAr) continue;
  const key = norm(titleAr);
  if (have.has(key) && !m.force) continue;                       // same headline already on the site (force: newsroom rewrite)
  if (sourceUrl && haveUrl.has(sourceUrl.toLowerCase()) && !m.force) continue; // same source link already used
  const id = m.id ? String(m.id).replace(/[^a-z0-9-]/gi, "") : crypto.createHash("md5").update(key).digest("hex").slice(0, 10);
  const link = "manual:" + id;
  const rawTs = m.published_at || m.ts || "";
  const ts = rawTs ? Date.parse(rawTs) : Date.now();
  added.push({
    link, src: "الخبر دلوقتي", lang: "ar", ts: isNaN(ts) ? Date.now() : ts,
    cat: m.cat || m.category || "أخبار", country: m.country || "", score: 999, manual: true,
    verifiedBy: (Array.isArray(m.sources) && m.sources.length ? m.sources.map(String) : (sourceName ? [sourceName] : ["الخبر دلوقتي"])), verifiedAt: Date.now(), matches: (Array.isArray(m.sources) && m.sources.length) || 1,
    world: !!(m.country && m.country !== "مصر"),
    realImg: /^https?:/i.test(img) ? img : "",
    manualImage: /^file:/i.test(img) ? img.slice(5) : "",
    imageCredit: String(m.image_credit || m.imageCredit || ""),
    realVideo: "", hasRealMedia: /^https?:/i.test(img),
    sourceName, sourceUrl,          // kept for the log and the archive, never rendered
    ar: { title: titleAr, summary: excerpt, body: bodyAr },
    en: { title: titleEn || titleAr, summary: excerptEn, body: "" },
  });
  have.add(key);
  if (sourceUrl) haveUrl.add(sourceUrl.toLowerCase());
}
d.stories = added.concat(d.stories);
fs.writeFileSync(FEED, JSON.stringify(d, null, 1));
console.log("manual stories:", added.length, "| total:", d.stories.length);
