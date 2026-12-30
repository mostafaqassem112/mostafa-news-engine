const fs=require("fs");
const crypto=require("crypto");
const d=JSON.parse(fs.readFileSync("/tmp/gen/feed.json","utf8"));
let videos=[];try{videos=JSON.parse(fs.readFileSync("/tmp/gen/videos.json","utf8"));}catch(e){}
const ALLST=d.stories.slice();                 // every story: pages + archive
d.stories=d.stories.filter(s=>s.manual);       // public lists: only our own rewritten stories
const BASE="https://mostafa-news.pages.dev";
let VERIFY="";
try { VERIFY=require("fs").readFileSync("/tmp/gen/site-verify.html","utf8").trim(); } catch(e){}
const sid=s=>crypto.createHash("md5").update(s.link).digest("hex").slice(0,10);
const og=(title,desc,path,img)=>`<meta property="og:type" content="article"><meta property="og:site_name" content="الخبر دلوقتي | NEWS NOW"><meta property="og:locale" content="ar_EG"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}${img||"/assets/og.png"}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${BASE}${path}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${BASE}${img||"/assets/og.png"}">`;
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const creditHtml=t=>esc(t).replace(/(https?:\/\/[^\s<]+)/g,u=>`<a href="${u}" rel="nofollow noopener" target="_blank">صفحة الصورة</a>`);
const ago=ts=>{const m=Math.round((Date.now()-ts)/60000);if(!(m>0))return "الآن";if(m<60)return m+" د";const h=Math.round(m/60);return h<24?h+" س":Math.round(h/24)+" ي";};
const CATSLUG={"سياسة":"politics","اقتصاد":"business","عربي":"arab","عالمي":"world","رياضة":"sport","تكنولوجيا":"tech","صحة":"health","فن":"arts","أخبار":"news"};
const CATC={"رياضة":"#0f766e","اقتصاد":"#b45309","تكنولوجيا":"#6d28d9","فن":"#be185d","سياسة":"#1d4ed8","عربي":"#0e7490","عالمي":"#7c3aed","صحة":"#15803d","أخبار":"#475569"};
const vidBlock=videos.length?`<div class="vidbox">${videos.map(v=>`<div class="vidcard"><div class="vidhead"><span class="vidtag">فيديو</span><b>${esc(v.label||"نشرة")}</b><span class="viddate">${esc(v.date||"")}</span></div><video controls playsinline preload="metadata" poster="/assets/og.png" src="/video/${esc(v.file)}"></video><p class="vidnote">${esc(v.note||"ملخص أهم أخبار اليوم بصوت عربي وترجمة إنجليزية")}</p></div>`).join("")}</div>`:"";
const card=s=>`<article class="card" data-cat="${esc(s.cat)}" data-q="${esc((s.ar.title+' '+s.ar.summary+' '+s.en.title+' '+s.en.summary).toLowerCase())}">
  <div class="body">
    <img class="thumb" src="assets/sections/${CATSLUG[s.cat]||"news"}.webp" alt="" loading="lazy" width="132" height="72" onerror="this.style.display='none'">
    <div class="meta">
      <span class="mark"><img src="assets/logo-192.png" alt=""></span>
      <span class="chip" style="--c:${CATC[s.cat]||"#475569"}">${esc(s.cat)}</span>
      ${s.country?`<span class="country">${esc(s.country)}</span>`:""}
      ${(s.world && /مصر|Egypt|القاهرة|Cairo|السويس|Suez/i.test((s.ar.title||"")+" "+(s.ar.summary||"")+" "+(s.en.title||"")))?`<span class="country eg">يهم مصر</span>`:""}
      <span>${ago(s.ts)}</span>
    </div>
    <h2><a class="t" data-ar="${esc(s.ar.title)}" data-en="${esc(s.en.title)}" href="/s/${sid(s)}">${esc(s.ar.title)}</a></h2>
    <p class="t" data-ar="${esc(s.ar.summary)}" data-en="${esc(s.en.summary)}">${esc(s.ar.summary)}</p>
    <a class="more" href="/s/${sid(s)}" data-ar="الخبر كامل ←" data-en="Full story ←">الخبر كامل ←</a>
  </div></article>`;
const cats=[...new Set(d.stories.map(s=>s.cat))];
const chips=cats.map(c=>`<button class="fchip" data-c="${esc(c)}">${esc(c)} <b>${d.stories.filter(s=>s.cat===c).length}</b></button>`).join("");
const upd=new Date(d.updated).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"});
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1567113628245960' crossorigin='anonymous'></script><meta name="viewport" content="width=device-width,initial-scale=1">${VERIFY?("\n"+VERIFY):""}
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"><link rel="canonical" href="https://mostafa-news.pages.dev/"><title>الخبر دلوقتي | NEWS NOW</title>
<meta name="description" content="أهم أخبار مصر والعالم بالعربي، مكتوبة بكلامنا ومؤكدة من أكثر من مصدر، مع أسعار الذهب والعملات والطقس والمواعيد اللي تهم البيت المصري.">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"الخبر دلوقتي","alternateName":"NEWS NOW","url":"https://mostafa-news.pages.dev","inLanguage":"ar","publisher":{"@type":"NewsMediaOrganization","name":"الخبر دلوقتي","url":"https://mostafa-news.pages.dev","logo":{"@type":"ImageObject","url":"https://mostafa-news.pages.dev/assets/logo-192.png","width":192,"height":192}}}</script>
${og("الخبر دلوقتي | NEWS NOW","أهم "+d.stories.length+" خبر عربي وإنجليزي، مترجمة ومؤكدة، تحديث لحظة بلحظة.","/")}
<link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#0b1220"><script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></script>
<script>
window.OneSignalDeferred=window.OneSignalDeferred||[];
OneSignalDeferred.push(async function(OneSignal){
  try{
    await OneSignal.init({
      appId:"5d9cd62a-17c0-41e8-8a2f-882c61294f8f",
      safari_web_id:"web.onesignal.auto.0f5ba526-5606-4a7b-90fa-69fc66b30a70",
      serviceWorkerPath:"/sw.js",
      serviceWorkerParam:{scope:"/"},
      promptOptions:{slidedown:{prompts:[{type:"push",autoPrompt:true,delaySeconds:25,text:{actionMessage:"تحب نبعتهولك أول ما ينزل خبر مهم؟",acceptButton:"أيوه",cancelButton:"مش دلوقتي"}}]}}
    });
  }catch(e){}
});
</script><script>if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}</script><link rel="icon" href="assets/logo-192.png"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&family=Inter:wght@400;600;800&display=swap" rel="stylesheet">
<style>
:root{--navy:#0b1220;--navy2:#141d31;--bg:#f5f6f9;--gold:#c9a227;--red:#c1272d}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#12182a;font-family:"Cairo",system-ui,sans-serif;line-height:1.7}
html[dir=ltr] body{font-family:"Inter","Cairo",sans-serif}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
header{background:var(--navy);color:#fff;position:sticky;top:0;z-index:9}
.hin{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 16px;max-width:1040px;margin:0 auto}
.brand img{height:48px}
.tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
button.btn{background:transparent;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;padding:6px 13px;font:600 13px "Cairo";cursor:pointer}
.gt{background:rgba(255,255,255,.08);border-radius:999px;padding:2px 8px}
.gt select{background:transparent;border:0;color:#fff;font:600 13px "Cairo";padding:4px}
.gt option{color:#111}
.bar{background:var(--navy2);color:#b9c2d4;font:600 12px "Cairo"}
.bar .wrap{display:flex;justify-content:space-between;gap:8px;padding:6px 16px;flex-wrap:wrap}
.live{color:#ff6b63}
.searchbox{display:flex;gap:8px;margin:18px 0 10px}
.searchbox input{flex:1;padding:12px 16px;border-radius:12px;border:1px solid #dde2ec;font:600 15px "Cairo",sans-serif;background:#fff;outline:none}
.searchbox input:focus{border-color:#c1272d}
.fchips{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 14px}
.brkbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:10px 14px;margin:0 0 12px}
.brktag{background:#c1272d;color:#fff;border-radius:6px;padding:2px 10px;font:800 12px "Cairo";letter-spacing:.5px}
.brklist{display:flex;gap:14px;flex-wrap:wrap}
.brklist a{color:#7f1d1d;font-weight:700;text-decoration:none;font-size:13px}
.brknote{color:#9a5b5b;font-size:11.5px;font-weight:700}
.vidbox{margin:0 0 14px}
.vidcard{background:#0b1220;border-radius:14px;padding:14px 16px;color:#fff}
.vidhead{display:flex;gap:10px;align-items:center;margin-bottom:10px;font:800 15px "Cairo"}
.vidtag{background:#c1272d;color:#fff;border-radius:6px;padding:2px 9px;font-size:11.5px}
.viddate{color:#9aa6bd;font-size:12px;font-weight:700}
.vidcard video{width:100%;max-height:68vh;border-radius:10px;background:#000;display:block}
.vidnote{color:#aeb8cc;font-size:12px;font-weight:700;margin:8px 0 0}
.fchip{background:#fff;border:1px solid #e2e6ef;border-radius:999px;padding:6px 12px;font:700 12.5px "Cairo";color:#3d4759;cursor:pointer}
.fchip b{color:#9aa3b2;font-weight:700}
.fchip.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.fchip.on b{color:#c9d3e6}
h1.lead{font-size:19px;margin:16px 0 2px}.sub{color:#5b6577;font-size:13px;margin:0 0 6px}
.card{background:#fff;border-radius:14px;margin-bottom:12px;box-shadow:0 3px 14px rgba(11,18,32,.06);border-inline-start:5px solid #c1272d}
.body{padding:14px 18px}
.meta{display:flex;gap:8px;align-items:center;font:700 11.5px "Cairo";color:#7a8496;margin-bottom:5px;flex-wrap:wrap}
.thumb{float:inline-start;width:150px;height:100px;object-fit:cover;border-radius:10px;margin-inline-end:14px;margin-bottom:6px;background:#e9edf4}
@media(max-width:560px){.thumb{width:100px;height:72px}}
.ver{display:inline-block;background:#ecfdf3;color:#166534;border:1px solid #bbf7d0;border-radius:999px;padding:2px 9px;font-size:10.5px;font-weight:700}
.mark{display:inline-flex;background:#0b1220;border-radius:6px;padding:2px}.mark img{width:16px;height:16px;border-radius:4px}
.chip{background:var(--c,#475569);color:#fff;border-radius:6px;padding:2px 8px;font-size:11px}
.country{background:#eef1f7;color:#41506b;border-radius:6px;padding:2px 8px;font-size:11px}
.meta .src{color:var(--red)}
h2{margin:0 0 4px;font-size:17px;line-height:1.45}
p{margin:0 0 6px;color:#3d4759;font-size:13.5px}
.more{font:700 12.5px "Cairo";color:#1d4ed8;text-decoration:none}
h2 a{color:inherit;text-decoration:none}h2 a:hover{color:#c1272d}
footer{color:#6b7486;font-size:12px;text-align:center;padding:18px 0 40px}
.tag{display:inline-block;background:#eceff5;border-radius:999px;padding:4px 11px;font-weight:700;color:#4a5468;margin-bottom:6px}
.empty{display:none;text-align:center;color:#7a8496;padding:30px 0;font-weight:600}
.latest{background:#fff;border:1px solid #e6e9f0;border-radius:14px;padding:12px 14px;margin:14px 0 10px;box-shadow:0 2px 10px rgba(11,18,32,.05)}
.latest .lhead{font:800 13px "Cairo";color:#c1272d;margin-bottom:8px}
.latest a{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:7px 0;border-top:1px dashed #eef1f6;text-decoration:none;color:#12182a}
.latest a:first-of-type{border-top:0}
.latest a b{font:700 14.5px "Cairo";line-height:1.5}
.latest a span{font:700 12px "Cairo";color:#7a8496;white-space:nowrap}
@media(max-width:560px){.latest a b{font-size:13.5px}}
</style></head><body>
<header><div class="hin"><div class="brand"><img src="assets/wordmark.png" alt="الخبر دلوقتي"></div>
<div class="tools"><a class="btn" href="/today" style="text-decoration:none">ملخص اليوم</a><a class="btn" href="/archive" style="text-decoration:none">أرشيف</a><a class="btn" href="/world" style="text-decoration:none">أخبار العالم</a><button class="btn" id="langToggle">English</button><div class="gt"><select id="gtSel"><option value="">ترجمة لأي لغة</option></select></div></div></div>
<div class="bar"><div class="wrap"><span class="live">● تحديث تلقائي</span><span>آخر تحديث: ${esc(upd)} (القاهرة)</span></div></div></header>
<main class="wrap">
<h1 class="lead t" data-ar="أهم الأخبار الآن" data-en="Top stories now">أهم الأخبار الآن</h1>
<p class="sub t" data-ar="${d.stories.length} خبر عربي وإنجليزي — مترجمة ومؤكدة، تحديث لحظة بلحظة." data-en="${d.stories.length} stories in Arabic and English — verified, updated around the clock.">${d.stories.length} خبر عربي وإنجليزي — مترجمة ومؤكدة، تحديث لحظة بلحظة.</p>
<div class="latest"><div class="lhead">● أحدث الآن</div>${d.stories.slice().sort((a,b)=>b.ts-a.ts).slice(0,3).map(s=>`<a href="/s/${sid(s)}"><b>${esc(s.ar.title)}</b><span>${ago(s.ts)}</span></a>`).join("")}</div>
<div class="searchbox"><input id="q" type="search" placeholder="ابحث في الأخبار (عربي أو إنجليزي)…" aria-label="بحث"></div>
<div class="fchips" id="chips">${chips}</div>
${d.stories.filter(s=>s.breaking).length?`<div class="brkbar"><span class="brktag">عاجل</span><div class="brklist">${d.stories.filter(s=>s.breaking).sort((a,b)=>((b.verifiedBy||[]).length-(a.verifiedBy||[]).length)).slice(0,4).map(s=>`<a href="/s/${sid(s)}">${esc(s.ar.title)}</a>`).join("")}</div><span class="brknote">بانتظار تأكيد مصدر تاني خلال ٦٠ دقيقة</span></div>`:''}
${vidBlock}
<div id="list">${d.stories.map(card).join("\n")}</div>
<p class="empty" id="empty">مفيش نتائج للبحث ده.</p>
</main>
<footer><div style="max-width:1040px;margin:0 auto;padding:22px 16px 40px;display:flex;gap:16px;flex-wrap:wrap;justify-content:space-between;align-items:center"><div>الخبر دلوقتي، NEWS NOW · أخبار مترجمة ومؤكدة</div><nav style="display:flex;gap:14px;flex-wrap:wrap"><a href="/today" style="color:#c8d1e2;text-decoration:none">ملخص اليوم</a><a href="/archive" style="color:#c8d1e2;text-decoration:none">أرشيف</a><a href="/about" style="color:#c8d1e2;text-decoration:none">من نحن</a><a href="/contact" style="color:#c8d1e2;text-decoration:none">اتصل بنا</a><a href="/privacy" style="color:#c8d1e2;text-decoration:none">الخصوصية</a><a href="/terms" style="color:#c8d1e2;text-decoration:none">الشروط</a></nav>
<div style="width:100%;border-top:1px solid #1c2740;padding-top:14px;margin-top:4px"><div style="font:800 12px Cairo,sans-serif;color:#8b95a7;margin-bottom:8px">الأقسام</div><nav style="display:flex;gap:12px;flex-wrap:wrap">${Object.keys(CATSLUG).map(c=>`<a href="/c/${CATSLUG[c]}" style="color:#c8d1e2;text-decoration:none">${c}</a>`).join("")}</nav></div><div><a href="mailto:ghairqabillilhall@proton.me" style="color:#c9a227;text-decoration:none;font-weight:700">ghairqabillilhall@proton.me</a></div></div></footer>
<script>
var LANGS=[["en","English"],["fr","Français"],["de","Deutsch"],["es","Español"],["it","Italiano"],["tr","Türkçe"],["ru","Русский"],["zh-CN","中文"],["ja","日本語"],["hi","हिन्दी"],["ur","اردو"],["fa","فارسی"],["id","Indonesia"]];
var sel=document.getElementById('gtSel');
LANGS.forEach(function(l){var o=document.createElement('option');o.value=l[0];o.textContent=l[1];sel.appendChild(o)});
var r=document.createElement('option');r.value='__reset__';r.textContent='العربية / Original';sel.appendChild(r);
sel.addEventListener('change',function(){var c=sel.value;if(!c)return;var h=location.hostname;
if(c==='__reset__'){document.cookie='googtrans=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT';location.reload();return}
document.cookie='googtrans=/ar/'+c+';path=/';document.cookie='googtrans=/ar/'+c+';path=/;domain=.'+h;location.reload()});
var btn=document.getElementById('langToggle');
function apply(l){document.documentElement.lang=l;document.documentElement.dir=(l==='ar')?'rtl':'ltr';
document.querySelectorAll('[data-ar]').forEach(function(e){var v=e.getAttribute('data-'+l);if(v!==null)e.textContent=v});
btn.textContent=(l==='ar')?'English':'العربية';try{localStorage.setItem('brief-lang',l)}catch(e){}}
btn.addEventListener('click',function(){apply(document.documentElement.lang==='ar'?'en':'ar')});
try{var s=localStorage.getItem('brief-lang');if(s&&s!=='ar')apply(s)}catch(e){}
var cards=[].slice.call(document.querySelectorAll('.card'));
var q=document.getElementById('q'), empty=document.getElementById('empty'), activeCat='';
function filt(){var v=(q.value||'').trim().toLowerCase();var n=0;
 cards.forEach(function(c){var okC=!activeCat||c.getAttribute('data-cat')===activeCat;var okQ=!v||c.getAttribute('data-q').indexOf(v)>-1;var show=okC&&okQ;c.style.display=show?'':'none';if(show)n++});
 empty.style.display=n?'none':'block';}
q.addEventListener('input',filt);
document.querySelectorAll('.fchip').forEach(function(b){b.addEventListener('click',function(){
 var c=b.getAttribute('data-c');
 if(activeCat===c){activeCat='';b.classList.remove('on')}else{activeCat=c;document.querySelectorAll('.fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on')}
 filt()})});
window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:'ar',autoDisplay:false},'gt_root')};
var sc=document.createElement('script');sc.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';sc.async=true;document.body.appendChild(sc);
</script><div id="gt_root" style="position:fixed;left:-9999px;top:0"></div><!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "0087c299b3e4456d9a9a5f4d2e09bdc5"}'></script><!-- End Cloudflare Web Analytics --></body></html>`;
const paras=t=>String(t||"").split(/\n+/).map(x=>x.trim()).filter(x=>x.length>1).map(x=>`<p>${esc(x)}</p>`).join("");
const dt=ts=>new Date(ts).toLocaleString("ar-EG",{timeZone:"Africa/Cairo",dateStyle:"medium",timeStyle:"short"});
const descOf=s=>{let t=String((s.ar&&(s.ar.summary||s.ar.body))||(s.en&&(s.en.summary||s.en.body))||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();if(!t)t=String((s.ar&&s.ar.title)||"");if(t.length>158){t=t.slice(0,156);const k=t.lastIndexOf(" ");if(k>80)t=t.slice(0,k);t=t+"…";}return t;};
const ldStory=s=>JSON.stringify({"@context":"https://schema.org","@type":"NewsArticle",headline:s.ar.title,description:(s.ar.summary||s.en.summary||"").slice(0,200),inLanguage:"ar",datePublished:new Date(s.ts).toISOString(),dateModified:new Date(s.ts).toISOString(),articleSection:s.cat,isAccessibleForFree:true,author:[{"@type":"Organization","name":"هيئة تحرير الخبر دلوقتي","url":BASE+"/about"}],publisher:{"@type":"NewsMediaOrganization","name":"الخبر دلوقتي","url":BASE,"logo":{"@type":"ImageObject","url":BASE+"/assets/logo-192.png","width":192,"height":192}},isPartOf:{"@type":"WebSite","name":"الخبر دلوقتي","url":BASE},mainEntityOfPage:BASE+"/s/"+sid(s),image:[BASE+"/assets/og/"+sid(s)+".png"]});
const shareBox=s=>{const u=BASE+"/s/"+sid(s),t=s.ar.title;
const w="https://wa.me/?text="+encodeURIComponent(t+"\n"+u);
const f="https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(u);
const g="https://t.me/share/url?url="+encodeURIComponent(u)+"&text="+encodeURIComponent(t);
return `<div class="share"><div class="shead">شارك الخبر</div>
<a class="sb wa" href="${w}" target="_blank" rel="noopener">واتساب</a>
<a class="sb fb" href="${f}" target="_blank" rel="noopener">فيسبوك</a>
<a class="sb tg" href="${g}" target="_blank" rel="noopener">تليجرام</a>
<button class="sb cp" type="button" data-u="${u}" onclick="var b=this,u=b.getAttribute('data-u'),done=function(){b.textContent='تم النسخ ✓';setTimeout(function(){b.textContent='نسخ اللينك'},1800)},fb=function(){var t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(t);done()};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done,fb)}else{fb()}">نسخ اللينك</button></div>`;};
const relatedOf=s=>{const pool=ALLST.filter(x=>x.manual&&sid(x)!==sid(s));
const near=a=>Math.abs((a.ts||0)-(s.ts||0));
const same=pool.filter(x=>x.cat===s.cat).sort((a,b)=>near(a)-near(b));
const rest=pool.filter(x=>x.cat!==s.cat).sort((a,b)=>near(a)-near(b));
return same.concat(rest).slice(0,6);};
const relBlock=s=>{const r=relatedOf(s);if(!r.length)return "";
return `<div class="relbox"><div class="shead">أخبار ذات صلة</div>${r.map(x=>`<a class="relrow" href="/s/${sid(x)}"><span class="relcat">${esc(x.cat)}</span><b>${esc(x.ar.title)}</b><span class="reltime">${ago(x.ts)}</span></a>`).join("")}</div>`;};
const ldBread=s=>JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
{"@type":"ListItem","position":1,"name":"الرئيسية","item":BASE+"/"},
{"@type":"ListItem","position":2,"name":s.cat,"item":BASE+"/c/"+(CATSLUG[s.cat]||"news")},
{"@type":"ListItem","position":3,"name":s.ar.title,"item":BASE+"/s/"+sid(s)}]});
const stpl=s=>{
const arBody=s.ar.body||"", enBody=s.en.body||"";
const primaryIsAr=s.lang==="ar";
const arLabel=primaryIsAr?"النص الكامل":"الترجمة العربية";
const secLabel=primaryIsAr?"English translation":"النص الأصلي (English)";
const trNote=primaryIsAr?"الترجمة الإنجليزية آلية.":"الترجمة العربية آلية من النص الإنجليزي، والنص الأصلي بالإنجليزي أسفل الصفحة.";
return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1567113628245960' crossorigin='anonymous'></script><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="${s.manual?"index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1":"noindex,follow"}"><link rel="canonical" href="${BASE}/s/${sid(s)}"><meta name="description" content="${esc(descOf(s))}"><script type="application/ld+json">${ldStory(s)}</script><script type="application/ld+json">${ldBread(s)}</script><title>${esc(s.ar.title)} | الخبر دلوقتي</title>
${og(s.ar.title,(s.ar.summary||s.en.summary||"").slice(0,190),"/s/"+sid(s),"/assets/og/"+sid(s)+".png")}
<link rel="alternate" type="application/rss+xml" title="الخبر دلوقتي" href="/rss.xml"><link rel="manifest" href="/manifest.json"><meta name="theme-color" content="#0b1220"><script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></script>
<script>
window.OneSignalDeferred=window.OneSignalDeferred||[];
OneSignalDeferred.push(async function(OneSignal){
  try{
    await OneSignal.init({
      appId:"5d9cd62a-17c0-41e8-8a2f-882c61294f8f",
      safari_web_id:"web.onesignal.auto.0f5ba526-5606-4a7b-90fa-69fc66b30a70",
      serviceWorkerPath:"/sw.js",
      serviceWorkerParam:{scope:"/"},
      promptOptions:{slidedown:{prompts:[{type:"push",autoPrompt:true,delaySeconds:25,text:{actionMessage:"تحب نبعتهولك أول ما ينزل خبر مهم؟",acceptButton:"أيوه",cancelButton:"مش دلوقتي"}}]}}
    });
  }catch(e){}
});
</script><script>if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}</script><link rel="icon" href="/assets/logo-192.png"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>body{margin:0;background:#f5f6f9;font-family:"Cairo",sans-serif;color:#12182a;line-height:1.9}
.wrap{max-width:760px;margin:0 auto;padding:18px}header{background:#0b1220;color:#fff;padding:10px 16px}header img{height:48px}
.card{background:#fff;border-radius:16px;padding:22px 24px;margin-top:18px;box-shadow:0 4px 18px rgba(11,18,32,.07)}
.chip{background:#c1272d;color:#fff;border-radius:6px;padding:3px 9px;font-size:12px;font-weight:700}
h1{font-size:23px;line-height:1.5;margin:12px 0 8px}
.meta{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font:700 12.5px "Cairo";color:#7a8496;margin-bottom:14px}
.meta b{color:#c1272d}
p{color:#2b3446;font-size:15.5px;margin:0 0 14px}
.lede{font-weight:700;color:#12182a;font-size:16.5px}
h2.sec{font-size:14px;color:#5b6577;margin:26px 0 10px;padding-top:16px;border-top:1px dashed #e6e9f0}
.note{font-size:12px;color:#8b95a7;margin:0 0 10px}
.en{direction:ltr;text-align:left;font-family:Inter,"Cairo",sans-serif}
.en p{font-size:15px}
.ver{display:inline-block;background:#ecfdf3;color:#166534;border:1px solid #bbf7d0;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;margin-bottom:6px}
.brk{display:inline-block;background:#fee2e2;color:#991b1b;border:1px solid #fecaca;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;margin-bottom:6px}
figure.hero{margin:14px 0 6px}
figure.hero img,figure.hero video{width:100%;border-radius:12px;display:block;background:#e9edf4}
figure.hero figcaption{font-size:11.5px;color:#8b95a7;margin-top:6px}
.ai{display:inline-block;background:#111827;color:#fff;border-radius:5px;padding:1px 6px;font-size:10px;font-weight:800;margin-inline-end:6px;letter-spacing:.5px}
.srcname{display:inline-block;margin-top:18px;background:#eef1f7;color:#41506b;padding:9px 16px;border-radius:999px;font-weight:700;font-size:13px}
.back{display:inline-block;margin-top:16px;color:#1d4ed8;font-weight:700;text-decoration:none;font-size:13px}.crumbs{font-size:12.5px;color:#7a8496;font-weight:700;margin-bottom:8px}
.share{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:20px 0 6px;padding-top:16px;border-top:1px dashed #e6e9f0}
.share .shead{font:800 12.5px "Cairo";color:#5b6577;margin-inline-end:4px}
.sb{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:8px 15px;font:700 12.5px "Cairo";text-decoration:none;border:1px solid #e2e6ef;background:#fff;color:#2b3446;cursor:pointer}
.sb:hover{text-decoration:none;border-color:#c1272d}
.sb.wa{background:#25D366;border-color:#25D366;color:#fff}
.sb.fb{background:#1877F2;border-color:#1877F2;color:#fff}
.sb.tg{background:#229ED9;border-color:#229ED9;color:#fff}
.sb.cp{background:#0b1220;border-color:#0b1220;color:#fff}
.relbox{background:#fff;border:1px solid #e6e9f0;border-radius:14px;padding:12px 14px;margin:18px 0 4px;box-shadow:0 2px 10px rgba(11,18,32,.05)}
.relbox .shead{font:800 13px "Cairo";color:#c1272d;margin-bottom:8px}
.relrow{display:flex;gap:9px;align-items:baseline;padding:8px 0;border-top:1px dashed #eef1f6;text-decoration:none;color:#12182a}
.relrow:first-of-type{border-top:0}
.relrow b{font:700 14.5px "Cairo";line-height:1.5;flex:1}
.relcat{background:#eef1f7;color:#41506b;border-radius:6px;padding:2px 7px;font:700 11px "Cairo";white-space:nowrap}
.reltime{font:700 11.5px "Cairo";color:#7a8496;white-space:nowrap}.crumbs a{color:#1d4ed8;text-decoration:none}nav.fn{display:flex;gap:14px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px dashed #e6e9f0;font-size:13px;font-weight:700}nav.fn a{color:#1d4ed8;text-decoration:none}.latest{background:#fff;border:1px solid #e6e9f0;border-radius:14px;padding:12px 14px;margin:14px 0 10px;box-shadow:0 2px 10px rgba(11,18,32,.05)}
.latest .lhead{font:800 13px "Cairo";color:#c1272d;margin-bottom:8px}
.latest a{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:7px 0;border-top:1px dashed #eef1f6;text-decoration:none;color:#12182a}
.latest a:first-of-type{border-top:0}
.latest a b{font:700 14.5px "Cairo";line-height:1.5}
.latest a span{font:700 12px "Cairo";color:#7a8496;white-space:nowrap}
@media(max-width:560px){.latest a b{font-size:13.5px}}
</style></head><body>
<header><a href="/"><img src="/assets/wordmark.png" alt="الخبر دلوقتي"></a></header>
<div class="wrap"><div class="card">
<div class="crumbs"><a href="/">الرئيسية</a> › <a href="/c/${CATSLUG[s.cat]||"news"}">${esc(s.cat)}</a></div>
<span class="chip">${esc(s.cat)}${s.country?"، "+esc(s.country):""}</span>
<h1>${esc(s.ar.title)}</h1>
<div class="meta"><span>${esc(dt(s.ts))}</span></div>
${(s.verifiedBy&&s.verifiedBy.length>=2&&!s.singleSource)?'<div class="ver">✓ خبر مؤكد</div>':(s.breaking?'<div class="brk">عاجل — بانتظار تأكيد مصدر تاني خلال ٦٠ دقيقة</div>':'')}
${(s.manualImage||s.realImg)?`<figure class="hero"><img src="${s.manualImage?("/"+s.manualImage):s.realImg}" alt="${esc(s.ar.title)}" loading="lazy">${s.imageCredit?`<figcaption>${creditHtml(s.imageCredit)}</figcaption>`:""}</figure>`:`<figure class="hero"><img src="/assets/sections/${CATSLUG[s.cat]||"news"}.webp" alt="${esc(s.ar.title)}" width="1200" height="630" loading="lazy"><figcaption><span class="ai">رسم توضيحي</span> رسم من إعداد الموقع، مش صورة من الحدث</figcaption></figure>`}
${s.ar.summary?`<p class="lede">${esc(s.ar.summary)}</p>`:""}
${arBody?paras(arBody):""}
${(s.en.summary||"").trim()?`<div class="en"><h2 class="sec">English</h2><p>${esc(s.en.summary)}</p></div>`:""}
${shareBox(s)}
${relBlock(s)}
<nav class="fn"><a href="/c/${CATSLUG[s.cat]||"news"}">المزيد في ${esc(s.cat)} ←</a><a href="/today">ملخص اليوم</a><a href="/archive">الأرشيف</a><a href="/">كل الأخبار</a></nav>
</div></div><!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "0087c299b3e4456d9a9a5f4d2e09bdc5"}'></script><!-- End Cloudflare Web Analytics --></body></html>`;
};
require("fs").mkdirSync("/tmp/gen/site/s",{recursive:true});
ALLST.forEach(s=>fs.writeFileSync("/tmp/gen/site/s/"+sid(s)+".html",stpl(s)));
fs.writeFileSync("/tmp/gen/site/index.html",html);
const worldStories=d.stories.filter(s=>s.world);
const worldHtml=html
  .replace(/<title>[^<]*<\/title>/,'<title>أخبار العالم | الخبر دلوقتي</title>')
  .replace(/<div id="list">[\s\S]*?<\/div>\s*<p class="empty"/,'<div id="list">'+worldStories.map(card).join("\n")+'</div>\n<p class="empty"')
  .replace(/<h1 class="lead[^"]*"[^>]*>[^<]*<\/h1>/,'<h1 class="lead" data-ar="أخبار العالم" data-en="World news">أخبار العالم</h1>')
  .replace(/<p class="sub[^>]*>[^<]*<\/p>/,'<p class="sub">'+worldStories.length+' خبر عالمي مترجم للعربي — الشحن والطاقة والمنطقة وأخبار تهم مصر.</p>');
const worldHtml2=worldHtml
  .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="أخبار العالم بالعربي: الشحن والطاقة والمنطقة وأسعار النفط والغاز، مكتوبة بكلامنا ومؤكدة من أكثر من مصدر، وكل خبر له صلة بمصر.">')
  .replace(/\/assets\/og\.png/g,"/assets/og-world.png")
  .replace(/<meta property="og:url" content="[^"]*">/,'<meta property="og:url" content="https://mostafa-news.pages.dev/world">')
  .replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="https://mostafa-news.pages.dev/world">')
  .replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="أخبار العالم | الخبر دلوقتي">')
  .replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="أخبار العالم مترجمة للعربي — الشحن والطاقة والمنطقة وأخبار تهم مصر.">')
  .replace(/<meta name="twitter:title" content="[^"]*">/,'<meta name="twitter:title" content="أخبار العالم | الخبر دلوقتي">')
  .replace(/<title>[^<]*<\/title>/,'<title>أخبار العالم | الخبر دلوقتي</title>');
fs.writeFileSync("/tmp/gen/site/world.html",worldHtml2);
let posts="بوستات جاهزة للنشر، الخبر دلوقتي (NEWS NOW)\nآخر تحديث: "+upd+"\n"+"=".repeat(50)+"\n\n";
d.stories.forEach((s,i)=>{posts+=`#${i+1} [${s.cat}${s.country?"، "+s.country:""}]\n[عربي]\n${s.ar.title}\n${(s.ar.summary||"").slice(0,230)}\n${s.link}\n\n[English]\n${s.en.title}\n${(s.en.summary||"").slice(0,230)}\n${s.link}\n\n`+"-".repeat(42)+"\n\n"});
fs.writeFileSync("/tmp/gen/site/posts.txt",posts);
// keep every story in an archive so old links keep working and cards never vanish
const archPath="/tmp/gen/archive.json";
let arch=[];try{arch=JSON.parse(fs.readFileSync(archPath,"utf8"));}catch(e){}
const curIds=new Set(ALLST.map(s=>sid(s)));
d.stories.forEach(s=>{const id=sid(s);const e={id,title:s.ar.title,label:s.cat+(s.country?"، "+s.country:""),cat:s.cat,ts:s.ts,s};
  const i=arch.findIndex(a=>a.id===id); if(i>=0) arch[i]=e; else arch.push(e);});
// one story appears once: same link or same headline never lands twice in the archive
{
  const seenL=new Set(), seenT=new Set(), clean=[];
  [...arch].sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(a=>{
    const lk=String((a.s&&a.s.link)||a.sourceUrl||"").split("?")[0].replace(/\/+$/,"");
    const tk=String(a.title||"").replace(/[^\p{L}\p{N} ]/gu,"").replace(/\s+/g," ").trim().slice(0,70);
    if((lk&&seenL.has(lk))||(tk&&seenT.has(tk))) return;
    if(lk) seenL.add(lk);
    if(tk) seenT.add(tk);
    clean.push(a);
  });
  arch=clean;
}
arch=arch.slice(0,220);
fs.writeFileSync(archPath,JSON.stringify(arch,null,1));
const legacyPage=a=>`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1567113628245960' crossorigin='anonymous'></script><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="${BASE}/s/${a.id}"><meta property="og:type" content="article"><meta property="og:site_name" content="الخبر دلوقتي | NEWS NOW"><meta property="og:locale" content="ar_EG"><meta property="og:title" content="${esc(a.title)}"><meta property="og:description" content="${esc(a.title)} — خبر من أرشيف الخبر دلوقتي"><meta property="og:image" content="${BASE}/assets/og/${a.id}.png"><meta property="og:url" content="${BASE}/s/${a.id}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(a.title)}"><meta name="twitter:image" content="${BASE}/assets/og/${a.id}.png"><title>${esc(a.title)} | الخبر دلوقتي</title>
<link rel="alternate" type="application/rss+xml" title="الخبر دلوقتي" href="/rss.xml"><link rel="icon" href="/assets/logo-192.png"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap" rel="stylesheet">
<style>body{margin:0;background:#f5f6f9;font-family:"Cairo",sans-serif;color:#12182a;line-height:1.9}.wrap{max-width:760px;margin:0 auto;padding:18px}
header{background:#0b1220;padding:10px 16px}header img{height:48px}.card{background:#fff;border-radius:16px;padding:22px 24px;margin-top:18px}
h1{font-size:23px;line-height:1.5}.chip{background:#c1272d;color:#fff;border-radius:6px;padding:3px 9px;font-size:12px;font-weight:700}
img.hero{width:100%;border-radius:12px;margin-top:14px}.back{display:inline-block;margin-top:16px;color:#1d4ed8;font-weight:700;text-decoration:none}.latest{background:#fff;border:1px solid #e6e9f0;border-radius:14px;padding:12px 14px;margin:14px 0 10px;box-shadow:0 2px 10px rgba(11,18,32,.05)}
.latest .lhead{font:800 13px "Cairo";color:#c1272d;margin-bottom:8px}
.latest a{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:7px 0;border-top:1px dashed #eef1f6;text-decoration:none;color:#12182a}
.latest a:first-of-type{border-top:0}
.latest a b{font:700 14.5px "Cairo";line-height:1.5}
.latest a span{font:700 12px "Cairo";color:#7a8496;white-space:nowrap}
@media(max-width:560px){.latest a b{font-size:13.5px}}
</style></head><body>
<header><a href="/"><img src="/assets/wordmark.png" alt="الخبر دلوقتي"></a></header>
<div class="wrap"><div class="card"><span class="chip">${esc(a.label||a.cat)}</span><h1>${esc(a.title)}</h1>
<img class="hero" src="/assets/og/${a.id}.png" alt="رسم توضيحي">
<p style="color:#7a8496;font-size:13px;font-weight:700">خبر من أرشيف الموقع</p>
<a class="back" href="/">← كل الأخبار</a> · <a class="back" href="/archive">الأرشيف</a></div></div><!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "0087c299b3e4456d9a9a5f4d2e09bdc5"}'></script><!-- End Cloudflare Web Analytics --></body></html>`;
arch.filter(a=>!curIds.has(a.id)).forEach(a=>{
  const p="/tmp/gen/site/s/"+a.id+".html";
  if(fs.existsSync(p)) return;
  fs.writeFileSync(p, a.s ? stpl(a.s) : legacyPage(a));
});
console.log("rendered",d.stories.length,"cards |",cats.length,"categories");
