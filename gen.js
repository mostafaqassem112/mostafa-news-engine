const fs=require("fs");
const FEEDS=[
 {name:"Egypt Independent",url:"https://www.egyptindependent.com/feed/",lang:"en",w:10,cat:"سياسة"},
 {name:"Daily News Egypt",url:"https://dailynewsegypt.com/feed/",lang:"en",w:8,cat:"اقتصاد"},
 {name:"Egyptian Gazette",url:"https://egyptian-gazette.com/feed/",lang:"en",w:8,cat:"سياسة"},
 {name:"Enterprise",url:"https://enterprise.news/feed/",lang:"en",w:8,cat:"اقتصاد"},
 {name:"Arab News",url:"https://www.arabnews.com/rss.xml",lang:"en",w:6,cat:"عالمي"},
 {name:"BBC عربي",url:"https://feeds.bbci.co.uk/arabic/rss.xml",lang:"ar",w:9,cat:"عالمي"},
 {name:"سكاي نيوز عربية",url:"https://www.skynewsarabia.com/rss",lang:"ar",w:8,cat:"عالمي"},
 {name:"الجزيرة نت",url:"https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9",lang:"ar",w:7,cat:"عربي"},
 {name:"المصري اليوم",url:"https://www.almasryalyoum.com/rss/rssfeed",lang:"ar",w:9,cat:"سياسة"},
 {name:"القدس العربي",url:"https://www.alquds.co.uk/feed/",lang:"ar",w:6,cat:"عربي"},
 {name:"عربية تكنولوجيا",url:"https://aitnews.com/feed/",lang:"ar",w:6,cat:"تكنولوجيا"},
 {name:"Egypt Independent فن",url:"https://www.egyptindependent.com/category/culture/feed/",lang:"en",w:7,cat:"فن"},
 {name:"Daily News Egypt فن",url:"https://dailynewsegypt.com/category/culture/feed/",lang:"en",w:7,cat:"فن"},
 {name:"DW عربية",url:"https://rss.dw.com/rdf/rss-ar-cul",lang:"ar",w:7,cat:"عربي"},
 {name:"فرانس 24 عربي",url:"https://www.france24.com/ar/rss",lang:"ar",w:6,cat:"عربي"},
 {name:"الشرق الأوسط",url:"https://aawsat.com/feed",lang:"ar",w:6,cat:"عربي"},
 {name:"BBC World",url:"https://feeds.bbci.co.uk/news/world/rss.xml",lang:"en",w:10,cat:"عالمي"},
 {name:"BBC Middle East",url:"https://feeds.bbci.co.uk/news/world/middle_east/rss.xml",lang:"en",w:9,cat:"عالمي"},
 {name:"Al Jazeera English",url:"https://www.aljazeera.com/xml/rss/all.xml",lang:"en",w:10,cat:"عالمي"},
 {name:"DW English",url:"https://rss.dw.com/rdf/rss-en-world",lang:"en",w:8,cat:"عالمي"},
 {name:"France 24 English",url:"https://www.france24.com/en/rss",lang:"en",w:8,cat:"عالمي"},
 {name:"NYT World",url:"https://rss.nytimes.com/services/xml/rss/nyt/World.xml",lang:"en",w:9,cat:"عالمي"},
 {name:"CNN World",url:"https://www.cnn.com/rss/edition_world.rss",lang:"en",w:8,cat:"عالمي"},
 {name:"Euronews",url:"https://www.euronews.com/rss?level=theme&name=news",lang:"en",w:7,cat:"عالمي"},
 {name:"UN News",url:"https://news.un.org/feed/subscribe/en/news/all/rss.xml",lang:"en",w:6,cat:"عالمي"},
 {name:"gCaptain",url:"https://gcaptain.com/feed/",lang:"en",w:8,cat:"اقتصاد"},
 {name:"Splash247",url:"https://splash247.com/feed/",lang:"en",w:7,cat:"اقتصاد"},
 {name:"Hellenic Shipping News",url:"https://www.hellenicshippingnews.com/feed/",lang:"en",w:6,cat:"اقتصاد"},
 {name:"OilPrice",url:"https://oilprice.com/rss/main",lang:"en",w:7,cat:"اقتصاد"},
 {name:"Gulf News",url:"https://gulfnews.com/feed/",lang:"en",w:6,cat:"عربي"},
 {name:"Gulf Times",url:"https://www.gulf-times.com/rssFeed/8",lang:"en",w:6,cat:"عربي"},
 {name:"القدس العربي دولي",url:"https://alquds.com/ar/rss",lang:"ar",w:6,cat:"عالمي"},
 {name:"الرؤية عمان",url:"https://alroya.om/rss",lang:"ar",w:5,cat:"عربي"},
 {name:"عربي21",url:"https://arabi21.com/feed",lang:"ar",w:6,cat:"عربي"},
 {name:"CNN عربي",url:"https://arabic.cnn.com/api/v1/rss/rss.xml",lang:"ar",w:7,cat:"عالمي"},
 {name:"الأناضول",url:"https://www.aa.com.tr/ar/rss/default?cat=guncel",lang:"ar",w:5,cat:"عربي"},
 {name:"عربي بوست",url:"https://arabicpost.net/feed",lang:"ar",w:5,cat:"عربي"},
 {name:"نون بوست",url:"https://www.noonpost.com/feed",lang:"ar",w:4,cat:"عربي"},
 {name:"اليوم السابع",url:"https://www.youm7.com/rss/SectionRss?SectionID=65",lang:"ar",w:5,cat:"عربي"}
];
const CATS={
 "رياضة":["مباراة","الدوري","دورى","الأهلي","الزمالك","بيراميدز","الهلال","الترجي","لاعب","منتخب","كأس","ملعب","هدف","المصري","سموحة","الاتحاد","فوز","تعادل","المونديال","أولمبي","football","match","league","goal","club","sport","Cup","Olympic"],
 "اقتصاد":["البنك المركزي","الدولار","الجنيه","التضخم","الفائدة","البورصة","استثمار","اقتصاد","تصدير","واردات","الذهب","النفط","البترول","GDP","inflation","economy","bank","pound","market","invest","trade","oil","gold"],
 "تكنولوجيا":["تطبيق","ذكاء اصطناعي","هاتف","أيفون","أندرويد","إنترنت","شركة تقنية","تقنية","روبوت","AI","tech","Apple","Google","Microsoft","phone","app","software","cyber"],
 "فن":["فيلم","مسلسل","مهرجان","فنان","فنانة","أغنية","حفل","سينما","دراما","مسرح","مخرج","أوسكار","ألبوم","نجمة","بطولة","تصوير","تكريم","series","movie","actor","actress","music","concert","festival","Netflix","cinema","drama"],
 "سياسة":["السيسي","الحكومة","البرلمان","وزير","رئيس الوزراء","انتخابات","قانون","محافظ","الخارجية","Sisi","government","minister","parliament","election","president"],
 "صحة":["صحة","مستشفى","دواء","لقاح","مرض","health","hospital","vaccine","disease"]
};
const COUNTRY={"إيطاليا":"إيطاليا","فرنسا":"فرنسا","ألمانيا":"ألمانيا","أمريكا":"أمريكا","الولايات المتحدة":"أمريكا","بريطانيا":"بريطانيا","روسيا":"روسيا","أوكرانيا":"أوكرانيا","الصين":"الصين","اليابان":"اليابان","الهند":"الهند","تركيا":"تركيا","إيران":"إيران","إسرائيل":"إسرائيل","السودان":"السودان","ليبيا":"ليبيا","السعودية":"السعودية","الإمارات":"الإمارات","قطر":"قطر","الكويت":"الكويت","العراق":"العراق","سوريا":"سوريا","لبنان":"لبنان","اليمن":"اليمن","الأردن":"الأردن","المغرب":"المغرب","تونس":"تونس","الجزائر":"الجزائر","إسبانيا":"إسبانيا","كندا":"كندا","أستراليا":"أستراليا","باكستان":"باكستان","أفغانستان":"أفغانستان","Italy":"إيطاليا","France":"فرنسا","Germany":"ألمانيا","US":"أمريكا","United States":"أمريكا","Britain":"بريطانيا","Russia":"روسيا","Ukraine":"أوكرانيا","China":"الصين","Japan":"اليابان","India":"الهند","Turkey":"تركيا","Iran":"إيران","Israel":"إسرائيل","Sudan":"السودان","Libya":"ليبيا","Saudi":"السعودية","UAE":"الإمارات","Iraq":"العراق","Syria":"سوريا","Lebanon":"لبنان","Yemen":"اليمن","Jordan":"الأردن","Morocco":"المغرب","Tunisia":"تونس","Algeria":"الجزائر","Spain":"إسبانيا","Canada":"كندا","Pakistan":"باكستان"};
const EGY=["مصر","مصري","القاهرة","الإسكندرية","اسكندرية","الجيزة","السيسي","قناة السويس","رفح","Egypt","Cairo","Alexandria","Sisi","Egyptian","Suez"];
const JUNK=["بالفيديو","بالصور","مباشر","حصاد","فيديو","بث مباشر"];

const strip=s=>(s||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(/&[a-z]+;/g," ").replace(/\s+/g," ").trim();
const cdata=s=>!s?"":strip(s.replace(/<!\[CDATA\[|\]\]>/g,""));
const pick=(re,s)=>{const m=s.match(re);return m?m[1]:"";};
// Arabic-language feeds (اليوم السابع) write dates like "الأحد، 20 ديسمبر 2026 07:59 م" — Date.parse can't read them.
const AR_MON={يناير:0,فبراير:1,مارس:2,أبريل:3,ابريل:3,إبريل:3,مايو:4,يونيو:5,يوليو:6,أغسطس:7,اغسطس:7,سبتمبر:8,أكتوبر:9,اكتوبر:9,نوفمبر:10,ديسمبر:11};
const cairoToUTC=(y,mo,d,h,mi)=>{
  const want=Date.UTC(y,mo,d,h,mi); let guess=want;
  const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"Africa/Cairo",hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
  for(let i=0;i<2;i++){
    const parts=fmt.formatToParts(new Date(guess));
    const g=t=>Number((parts.find(p=>p.type===t)||{}).value);
    const seen=Date.UTC(g("year"),g("month")-1,g("day"),g("hour")%24,g("minute"));
    guess+=(want-seen);
  }
  return guess;
};
const arToMs=str=>{
  let s=String(str||"").replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x0660)).replace(/[\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)-0x06F0));
  const m=s.match(/(\d{1,2})\s+([^\s،,\d]+)\s+(\d{4})/); if(!m) return NaN;
  const mo=AR_MON[m[2].trim()]; if(mo===undefined) return NaN;
  const t=s.match(/(\d{1,2}):(\d{2})/); let h=t?Number(t[1]):0, mi=t?Number(t[2]):0;
  if(/(^|\s)م\s*$/.test(s)&&h<12) h+=12;
  if(/(^|\s)ص\s*$/.test(s)&&h===12) h=0;
  return cairoToUTC(Number(m[3]),mo,Number(m[1]),h,mi);
};
function parse(xml,f){
  const out=[]; const parts=xml.split(/<item[\s>]/).slice(1);
  for(const raw of parts){
    const it="<item "+raw;
    const title=cdata(pick(/<title>([\s\S]*?)<\/title>/,it));
    let link=cdata(pick(/<link>([\s\S]*?)<\/link>/,it))||(it.match(/<link[^>]*href="([^"]+)"/)||[])[1]||"";
    const desc=cdata(pick(/<description>([\s\S]*?)<\/description>/,it));
    const d=pick(/<pubDate>([\s\S]*?)<\/pubDate>/,it)||pick(/<dc:date>([\s\S]*?)<\/dc:date>/,it);
    let t=d?Date.parse(d):NaN; if(isNaN(t)&&d) t=arToMs(d);
    if(!title||!link) continue;
    out.push({title,link,summary:desc,ts:isNaN(t)?Date.now():t,src:f.name,lang:f.lang,w:f.w,defcat:f.cat});
  }
  return out;
}
const {classify: classifyShared}=require("/tmp/gen/classify.js");
const {applyQuality}=require("/tmp/gen/quality.js");
function classify(it){ return classifyShared(it.title, it.summary, it.defcat); }
function country(it){
  const b=it.title+" "+(it.summary||"");
  for(const k of Object.keys(COUNTRY)){ if(b.includes(k)) return COUNTRY[k]; }
  return "";
}
function score(it,now){
  const age=Math.max(0,(now-it.ts)/3600000);
  let s=50-age*2.2+it.w;
  const b=it.title+" "+it.summary;
  if(EGY.some(k=>b.includes(k))) s+=18;
  if(JUNK.some(k=>it.title.includes(k))) s-=25;
  if(it.title.length<16) s-=10;
  if(it.summary.length>60) s+=4;
  if(it.cat==="رياضة") s-=16;
  if(it.cat==="فن") s-=2;
  if(it.cat==="سياسة"||it.cat==="اقتصاد") s+=6;
  return s;
}
const norm=t=>(t||"").toLowerCase().replace(/[^\p{L}\p{N} ]/gu,"").split(/\s+/).filter(w=>w.length>2).slice(0,8).join(" ");


function permissiveLicense(html){
  const h=(html||"").toLowerCase();
  return /creativecommons\.org|cc[- ]by|public domain|publicdomain|wikimedia/.test(h);
}
function extractMedia(html,base){
  if(!html) return {};
  const pickMeta=(prop)=>{ const re=new RegExp('<meta[^>]+(?:property|name)=["\']'+prop+'["\'][^>]*content=["\']([^"\']+)["\']','i');
    const m=html.match(re); return m?m[1]:""; };
  let img=pickMeta("og:image:secure_url")||pickMeta("og:image")||pickMeta("twitter:image");
  let video=pickMeta("og:video:secure_url")||pickMeta("og:video:url")||pickMeta("og:video");
  const mp4=(html.match(/<video[^>]+src=["\']([^"\']+\.mp4[^"\']*)["\']/i)||[])[1]||"";
  if(!video && mp4) video=mp4;
  const abs=u=>{ try{ return u? new URL(u,base).href : ""; }catch(e){ return ""; } };
  img=abs(img); video=abs(video);
  if(img && !/^https?:/i.test(img)) img="";
  if(video && !/^https?:/i.test(video)) video="";
  return {img,video};
}

function extractBody(html){
  if(!html) return "";
  let h=html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ")
           .replace(/<noscript[\s\S]*?<\/noscript>/gi," ").replace(/<!--[\s\S]*?-->/g," ")
           .replace(/<(nav|header|footer|aside|form|figure|figcaption|iframe|svg|video|audio)[\s\S]*?<\/\1>/gi," ");
  // prefer the article container when the page marks one
  const art=h.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  if(art && art[1].length>500) h=art[1];
  const BOIL=/لعرض هذا المحتوى|يبدو أن إحدى التطبيقات|لتتمكن من مشاهدة|مدة القراءة|اقرأ أيض|تابعنا على|اشترك في|جميع الحقوق محفوظة|سجل|تسجيل الدخول|أنشئ حساب|To view this content|Please allow|Subscribe|Sign up|Sign in|Create an account|Register|Log in|Read more|Advertisement|Cookie|Accept all|اقرأ المزيد|تخطي إلى المحتوى|Skip to main|Video content|مشغل الفيديو|الإعلانات|News related|Related stories|Related:|موضوعات ذات صلة|أخبار ذات صلة|اقرأ أيضًا|اقرأ ايضا|قد يعجبك|شاهد أيضا|المزيد من|اقرأ على|تابع القراءة|Share this|Follow us|Newsletter|prompt|ai assistant/i;
  const rawPs=[...h.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>strip(m[1])).filter(t=>t.length>60);
  const seenP=new Set(); const allPs=[];
  for(const t of rawPs){
    const k=t.replace(/\s+/g," ").slice(0,80);
    if(seenP.has(k)) continue; seenP.add(k);
    if(BOIL.test(t)) continue;
    if(/\(صور\)|\(فيديو\)/i.test(t) && t.length<400) continue;
    // a bare headline reads like a title: short, no sentence punctuation, title-case-ish
    const endsSentence=/[.!?\u061F،:]\s*$/.test(t);
    if(t.length<120 && !endsSentence) continue;
    if(t.length<70) continue;
    const head=t.slice(0,40); if(head.length>20 && t.split(head).length>2) continue;
    allPs.push(t);
  }
  let txt=allPs.join("\n\n");
  if(txt.length<120) txt="";
  txt=txt.replace(/\s*\n\s*/g,"\n").replace(/[ \t]{2,}/g," ").trim();
  if(/تخطي إلى المحتوى|Skip to main content|Video content|Sign up|Register/i.test(txt)) txt="";
  return txt.slice(0,4000);
}
function chunks(t,max){
  const out=[]; let cur="";
  for(const part of t.split(/(?<=[.!?\u061F])\s+/)){
    if((cur+" "+part).length>max && cur){ out.push(cur); cur=part; } else cur=(cur?cur+" ":"")+part;
  }
  if(cur) out.push(cur);
  return out;
}
async function trLong(text,from,to){
  if(!text) return "";
  const parts=chunks(text,700); const out=[];
  for(let i=0;i<parts.length;i+=6){
    const batch=parts.slice(i,i+6);
    const res=await Promise.all(batch.map(p=>tr(p,from,to)));
    res.forEach(r=>out.push(r||""));
  }
  return out.join(" ").trim();
}

async function tr(text,from,to){
  if(!text) return "";
  try{
    const u="https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl="+from+"&tl="+to+"&q="+encodeURIComponent(text.slice(0,800));
    const r=await fetch(u,{headers:{"user-agent":"Mozilla/5.0"}});
    const j=await r.json();
    if(Array.isArray(j)&&typeof j[0]==="string") return j[0];
    if(Array.isArray(j)&&Array.isArray(j[0])) return j[0].map(x=>x[0]).join("");
    return "";
  }catch(e){ return ""; }
}
(async()=>{
  const now=Date.now();
  const res=await Promise.allSettled(FEEDS.map(async f=>{
    const r=await fetch(f.url,{headers:{"user-agent":"Mozilla/5.0 (compatible; AkhbarMisr/1.0)"}});
    if(!r.ok) throw new Error(f.name+" "+r.status);
    return parse(await r.text(),f);
  }));
  let items=[]; res.forEach((r,i)=>{ if(r.status==="fulfilled") items=items.concat(r.value); else console.error("FEED FAIL",FEEDS[i].name,r.reason&&r.reason.message); });
  const seen=new Set(); const uniq=[];
  for(const it of items){ const k=norm(it.title); if(!k||seen.has(k)) continue; seen.add(k); if(now-it.ts>30*3600000) continue; it.cat=classify(it); it.country=country(it); it.score=score(it,now); uniq.push(it); }
  uniq.sort((a,b)=>b.score-a.score);
  // ---------- verification: 2+ independent sources ----------
  const NUM=/[0-9\u0660-\u0669]{2,}/g;
  // pure numbers (years, counts) never count as a shared word: "2026 in Pictures" must not
  // look like a match for an Arabic headline that happens to carry the date.
  const tokset=t=>new Set((t||"").toLowerCase().replace(/[^\p{L}\p{N} ]/gu," ").split(/\s+/).filter(w=>w.length>3&&!/^\d+$/.test(w)));
  const shared=(a,b)=>{const A=tokset(a),B=tokset(b);let n=0;A.forEach(x=>{if(B.has(x))n++});return n;};
  const sim=(a,b)=>{const A=tokset(a),B=tokset(b);return shared(a,b)/Math.max(1,Math.min(A.size,B.size));};
  const clusters=[];
  for(const it of uniq){
    let best=null,bestS=0;
    for(const c of clusters){ const sc=sim(it.title,c.rep.title); if(sc>bestS){bestS=sc;best=c;} }
    // two shared content words are the floor for "same event": one shared word is noise.
    if(best&&bestS>=0.42&&shared(it.title,best.rep.title)>=2) best.items.push(it); else clusters.push({rep:it,items:[it]});
  }
  const verified=[], rejected=[];
  // single-source tier-1 items run only as BREAKING, and only for 60 minutes
  const BREAK_FILE="/tmp/gen/breaking.json";
  let breakState={}; try{breakState=JSON.parse(fs.readFileSync(BREAK_FILE,"utf8"));}catch(e){}
  const BREAK_MS=60*60*1000;
  // "عاجل" is for hard news only: an incident, a decision or an official statement.
  // Questions, features and explainers never go in the breaking strip.
  // "شائعات / يعلق على / نفى / أنكر" هي خبر لين مش حادث أو قرار أو تصريح حاسم — مايدخلوش عاجل
  const SOFT=/(^|\s)شائعات|(^|\s)شائعة|يعلق على|(^|\s)علق على|(^|\s)نف[ىي](\s|$)|(^|\s)نفت(\s|$)|(^|\s)ينفي|(^|\s)أنكر|(^|\s)أنكرت/i;
  const FEATURE=/[؟?]|ما الذي|ماذا |لماذا|كيف |هل |حقيقة |تعرف على|أبرز |حكاية|قصة |بالصور|فيديو|صور |نصائح|دليلك|كل ما تريد/i;
  const BREAK_MAX_AGE=6*60*60*1000;
  // a headline must never end on a dangling connector ("... انفجار منجم إلى")
  const DANGLING=/^(إلى|الى|من|في|فى|على|عن|مع|بعد|قبل|حتى|أن|إن|و|أو|ثم|كما|منذ|خلال|بين|ضد|لدى|نحو|عند|حول|دون|حسب|وفق|إثر|وسط|جراء|بسبب|لـ)$/;
  const tidyTitle=t=>{let w=String(t||"").replace(/\s+/g," ").trim();
    let parts=w.split(" ");
    while(parts.length&&(DANGLING.test(parts[parts.length-1])||/^[،.:؛\-\/]+$/.test(parts[parts.length-1]))) parts.pop();
    return parts.join(" ").replace(/\s+([،.:؛])/g,"$1").replace(/[\s،.:؛\-\/]+$/,"").trim();};
  const RUMOR=/أنباء عن|تقارير عن|مصادر مطلعة|يُقال|يقال إن|شائعة|reportedly|rumou?r/i;
  // tier-1 outlets: a single one of these is enough to publish (logged as single-source)
  const TIER1=/^(BBC|الجزيرة|Al Jazeera|Reuters|AP$|Associated Press|AFP|France 24|فرانس 24|DW|CNN|NYT|New York Times|Euronews|UN News|الأناضول|Anadolu|Sky News|سكاي نيوز|الشرق الأوسط|عرب نيوز|Arab News)/i;
  const stripNums=t=>String(t||"")
    .replace(/[\u0660-\u0669]{2,}|[0-9]{2,}/g,"")
    .replace(/\s*[\/\\|]\s*/g," ")
    .replace(/\s{2,}/g," ")
    .replace(/\s+([،.:؛])/g,"$1")
    .replace(/^[\s،.:؛\-]+|[\s،.:؛\-]+$/g,"")
    .trim();
  for(const c of clusters){
    // a source only corroborates when its headline is strongly similar to ours, not merely clustered.
    const strong=c.items.filter(i=>i!==c.rep&&sim(i.title,c.rep.title)>=0.5&&shared(i.title,c.rep.title)>=2);
    const srcs=[...new Set([c.rep.src].concat(strong.map(i=>i.src)))];
    const base=c.rep.title+" "+(c.rep.summary||"");
    const nums=[...new Set(base.match(NUM)||[])];
    const missing=nums.filter(n=>!strong.some(i=>(i.title+" "+(i.summary||"")).includes(n)));
    const tier1=TIER1.test(c.rep.src);
    if(srcs.length<2){
      if(!tier1){ rejected.push({title:c.rep.title,src:c.rep.src,reason:"مصدر واحد بس (مش طبقة أولى)",at:Date.now()}); continue; }
      if(FEATURE.test(c.rep.title) || SOFT.test(c.rep.title) || (Date.now()-(c.rep.ts||Date.now()))>BREAK_MAX_AGE){
        rejected.push({title:c.rep.title,src:c.rep.src,reason:"مش خبر عاجل (سؤال/فضول/شائعات/نفي أو أقدم من ٦ ساعات)",at:Date.now()}); continue;
      }
      const since=Number(breakState[c.rep.link])||Date.now();
      if(Date.now()-since>BREAK_MS){ rejected.push({title:c.rep.title,src:c.rep.src,reason:"عاجل من غير تأكيد مصدر تاني خلال ٦٠ دقيقة",at:Date.now()}); continue; }
      c.rep.breaking=true; c.rep.breakingSince=since;
    }
    if(RUMOR.test(c.rep.title)){ rejected.push({title:c.rep.title,src:c.rep.src,reason:"صيغة غير مؤكدة (أنباء/تقارير/شائعة)",at:Date.now()}); continue; }
    const longest=c.items.slice().sort((a,b)=>((b.summary||"").length-(a.summary||"").length))[0];
    c.rep.summary=longest.summary||c.rep.summary;
    if(missing.length){
      // do not drop a verified story over one number: publish it without the number
      c.rep.title=stripNums(c.rep.title); c.rep.summary=stripNums(c.rep.summary);
      c.rep.numbersRemoved=missing.slice(0,4);
      c.rep.title=tidyTitle(c.rep.title);
      if(!c.rep.title || c.rep.title.length<12 || c.rep.title.split(" ").length<3){ rejected.push({title:base.slice(0,80),src:c.rep.src,reason:"العنوان كله أرقام غير مؤكدة",at:Date.now()}); continue; }
    }
    c.rep.title=tidyTitle(c.rep.title);
    c.rep.verifiedBy=srcs; c.rep.verifiedAt=Date.now(); c.rep.matches=c.items.length;
    c.rep.singleSource=srcs.length<2;
    verified.push(c.rep);
  }
  verified.sort((a,b)=>b.score-a.score);
  fs.writeFileSync("/tmp/gen/rejected.json",JSON.stringify({at:Date.now(),rejected},null,1));
  console.log("clusters:",clusters.length,"verified:",verified.length,"rejected:",rejected.length);

  const top=[]; const per={}; const taken=new Set();
  const addIt=it=>{ if(taken.has(it)||top.length>=44) return false; if((per[it.src]||0)>=4) return false; per[it.src]=(per[it.src]||0)+1; taken.add(it); top.push(it); return true; };
  const QUOTA={"فن":6,"رياضة":3,"تكنولوجيا":5,"صحة":2,"عربي":5,"عالمي":4,"اقتصاد":6,"سياسة":8};
  for(const c of Object.keys(QUOTA)){ let n=0; for(const it of verified){ if(n>=QUOTA[c]) break; if(it.cat===c && addIt(it)) n++; } }
  for(const it of verified){ if(top.length>=44) break; addIt(it); }
  top.sort((a,b)=>b.score-a.score);
  const bodies=new Array(top.length).fill("");
  const medias=new Array(top.length).fill(null);
  const licences=new Array(top.length).fill(false);
  const CONC=8;
  for(let i=0;i<top.length;i+=CONC){
    await Promise.all(top.slice(i,i+CONC).map(async (it,j)=>{
      try{
        const r=await fetch(it.link,{headers:{"user-agent":"Mozilla/5.0 (compatible; AkhbarMisr/1.0)","accept-language":it.lang}});
        if(!r.ok) return;
        const html=await r.text();
        bodies[i+j]=extractBody(html);
        medias[i+j]=extractMedia(html,it.link);
        licences[i+j]=permissiveLicense(html);
      }catch(e){}
    }));
  }
  const withMedia=top.map((it,idx)=>[it,idx]);
  const realMediaCount=medias.filter(m=>m&&(m.img||m.video)).length;
  console.log("stories with real (publisher) media:",realMediaCount,"of",top.length,"-> generated illustration for the rest");
  const stories=await Promise.all(top.map(async (it,idx)=>{
    const need=it.lang==="ar"?"en":"ar";
    const body=bodies[idx]&&bodies[idx].length>200?bodies[idx]:(it.summary||"");
    const [t,s,bt]=await Promise.all([
      tr(it.title,it.lang,need),
      it.summary?tr(it.summary.slice(0,400),it.lang,need):Promise.resolve(""),
      body?trLong(body,it.lang,need):Promise.resolve("")
    ]);
    const md=medias[idx]||{};
    const o={link:it.link,src:it.src,lang:it.lang,ts:it.ts,cat:it.cat,country:it.country,score:it.score,verifiedBy:it.verifiedBy||[it.src],verifiedAt:it.verifiedAt||Date.now(),matches:it.matches||1,world:!!it.country&&it.country!=="مصر",realImg:md.img||"",realVideo:md.video||"",hasRealMedia:!!(md.img||md.video),imgLicensed:!!licences[idx],singleSource:!!it.singleSource,breaking:!!it.breaking,breakingSince:it.breakingSince||0,numbersRemoved:it.numbersRemoved||[]};
    o[it.lang]={title:it.title,summary:it.summary,body};
    o[need]={title:t||it.title,summary:s||"",body:bt||""};
    return o;
  }));
  const keep=new Set(withMedia.map(([it])=>it.link));
  const storiesOut=applyQuality(stories.filter(s=>keep.has(s.link)));
  const breakOut={}; storiesOut.forEach(s=>{ if(s.breaking) breakOut[s.link]=s.breakingSince||Date.now(); });
  try{ fs.writeFileSync(BREAK_FILE, JSON.stringify(breakOut,null,1)); }catch(e){}
  fs.writeFileSync("/tmp/gen/feed.json",JSON.stringify({updated:Date.now(),sources:FEEDS.length,stories:storiesOut},null,1));
  const byCat={}; storiesOut.forEach(s=>byCat[s.cat]=(byCat[s.cat]||0)+1);
  console.log("sources:",FEEDS.length,"stories:",storiesOut.length,JSON.stringify(byCat));
})();
