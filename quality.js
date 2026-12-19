// Content quality pass: drop roundups/photo galleries, and never keep a summary that
// has nothing to do with its own headline (RSS descriptions sometimes carry ad copy).
const ROUNDUP = /(نشرة آخر الأخبار|ملخص الأخبار|أهم الأخبار اللي|بث مباشر|بالفيديو|بالصور|في صور|حصاد اليوم|news bulletin|live updates|photos of the year)/i;
const ARW = t => new Set(String(t || "").match(/[\u0621-\u064A]{4,}/g) || []);
const LATW = t => new Set(String(t || "").toLowerCase().match(/[a-z]{4,}/g) || []);
// Arabic words carry prefixes (ال، و، ب، ل، ف، ك) that break naive matching
const bare = w => w.replace(/^(وال|بال|كال|فال|لل|ال|و|ب|ل|ف|ك)+/, "");
function overlap(a, b) {
  const A = new Set([...ARW(a)].map(bare).concat([...LATW(a)]));
  let n = 0;
  for (const w of [...ARW(b)].map(bare).concat([...LATW(b)])) if (A.has(w)) n++;
  return n;
}
function fixSummary(s, k) {
  const o = s[k]; if (!o) return;
  const title = o.title || "";
  let sum = o.summary || "";
  // article extraction sometimes leaves a stray fragment after an ellipsis
  const cut = sum.search(/…|\.\.\./);
  if (cut > 40) sum = sum.slice(0, cut).trim();
  o.summary = sum;
  if (sum && overlap(title, sum) === 0) {
    const first = String(o.body || "").split(/\n+/).find(x => x.trim().length > 40) || "";
    o.summary = (first && overlap(title, first) > 0) ? first.slice(0, 240) : "";
    sum = o.summary;
  }
  // no usable feed description: fall back to the first real sentence of the article
  if (!sum) {
    const first = String(o.body || "").split(/\n+/).find(x => x.trim().length > 60) || "";
    if (first) o.summary = first.trim().slice(0, 240);
  }
}
function applyQuality(stories) {
  return stories
    .filter(s => s.manual || (!ROUNDUP.test((s.ar && s.ar.title) || "") && !ROUNDUP.test((s.en && s.en.title) || "")))
    .map(s => { fixSummary(s, "ar"); fixSummary(s, "en"); return s; });
}
module.exports = { applyQuality, overlap };
