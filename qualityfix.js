const fs=require("fs");
const {applyQuality}=require("/tmp/gen/quality.js");
const f="/tmp/gen/feed.json";
const d=JSON.parse(fs.readFileSync(f,"utf8"));
const before=d.stories.length;
const out=applyQuality(d.stories);
d.stories=out;
fs.writeFileSync(f,JSON.stringify(d,null,1));
console.log("quality pass:",before,"->",out.length,"stories; empty summaries:",out.filter(s=>!s.ar.summary).length);
