// Pre-deploy excerpt review. Default: report. With --fix: drop stories whose excerpt is
// empty or unrelated to its own headline, so a bad translation never reaches the site.
const fs = require("fs");
const { overlap } = require("/tmp/gen/quality.js");
const F = "/tmp/gen/feed.json";
const d = JSON.parse(fs.readFileSync(F, "utf8"));
const fix = process.argv.includes("--fix");
let bad = 0;
const drop = new Set();
d.stories.forEach((s, i) => {
  const t = s.ar.title || "", sm = s.ar.summary || "", body = s.ar.body || "";
  const hasArabic = /[\u0621-\u064A]/.test(t);
  const flags = [], severe = [];
  if (!sm) { flags.push("مفيش مقتطف"); severe.push(1); }
  else if (sm.length < 60) flags.push("مقتطف قصير (" + sm.length + ")");
  if (sm && overlap(t, sm) === 0) { flags.push("المقتطف ملوش علاقة بالعنوان"); severe.push(1); }
  if (/…|\.\.\./.test(sm)) { flags.push("مقتطف مقطوع (…)"); severe.push(1); }
  if (sm && /[a-zA-Z]{3,}/.test(sm) && !/[a-zA-Z]{3,}/.test(t)) flags.push("حروف لاتينية في المقتطف");
  if (!hasArabic) { flags.push("العنوان العربي مش عربي"); severe.push(1); }
  if (!body || body.length < 200) flags.push("نص الخبر قصير");
  if (flags.length) { bad++; console.log("#" + (i + 1), s.cat, "|", t.slice(0, 50), "→", flags.join(" + ")); }
  if (severe.length && !s.manual) drop.add(s.link);
});
console.log("checked", d.stories.length, "stories | flagged:", bad);
if (fix && drop.size) {
  d.stories = d.stories.filter(s => !drop.has(s.link));
  fs.writeFileSync(F, JSON.stringify(d, null, 1));
  console.log("dropped", drop.size, "stories with unusable excerpts →", d.stories.length, "left");
}
