// AdSense-readiness pages: privacy, terms, about, contact, today (original daily),
// archive, category pages, sitemap.xml, robots.txt, ads.txt
const fs = require("fs"), crypto = require("crypto");
const SITE = "/tmp/gen/site";
const BASE = "https://mostafa-news.pages.dev";
const d = JSON.parse(fs.readFileSync("/tmp/gen/feed.json", "utf8"));
d.stories = d.stories.filter(s => s.manual);   // public lists: only our own rewritten stories
let VERIFY = "";
try { VERIFY = fs.readFileSync("/tmp/gen/site-verify.html", "utf8").trim(); } catch (e) {}
let arch = [];
try { arch = JSON.parse(fs.readFileSync("/tmp/gen/archive.json", "utf8")); } catch (e) {}
let daily = { editions: [] };
let prices = null;
try { prices = JSON.parse(fs.readFileSync("/tmp/gen/prices.json", "utf8")); } catch (e) {}
try { daily = JSON.parse(fs.readFileSync("/tmp/gen/daily.json", "utf8")); } catch (e) {}
const EMAIL = "mqassemco@outlook.com";

const sid = l => crypto.createHash("md5").update(l).digest("hex").slice(0, 10);
const esc = s => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const CATMAP = { "سياسة": "politics", "اقتصاد": "business", "عربي": "arab", "عالمي": "world", "رياضة": "sport", "تكنولوجيا": "tech", "صحة": "health", "فن": "arts", "أخبار": "news" };
const slug = c => CATMAP[c] || "news";
const catList = Object.keys(CATMAP).filter(c => d.stories.some(s => s.cat === c));
const dt = ts => new Date(ts).toLocaleString("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" });
const dayKey = ts => new Date(ts).toLocaleDateString("ar-EG", { timeZone: "Africa/Cairo", weekday: "long", year: "numeric", month: "long", day: "numeric" });

const css = `*{box-sizing:border-box}body{margin:0;background:#f5f6f9;color:#12182a;font-family:"Cairo",system-ui,sans-serif;line-height:1.85}
a{color:#1d4ed8;text-decoration:none}a:hover{text-decoration:underline}
.top{background:#0b1220;color:#fff}
.top .in{max-width:900px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.top img{height:44px;display:block}
.nav{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;font-weight:700}
.nav a{color:#dfe5f1}.nav a:hover{color:#c9a227;text-decoration:none}
.wrap{max-width:900px;margin:0 auto;padding:18px 16px 40px}
.cats{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px}
.cats a{background:#fff;border:1px solid #e3e7ef;border-radius:999px;padding:5px 13px;font-size:13px;font-weight:700;color:#2b3446}
.cats a:hover{border-color:#c1272d;color:#c1272d;text-decoration:none}
.card{background:#fff;border-radius:16px;padding:22px 24px;margin-top:16px;box-shadow:0 4px 18px rgba(11,18,32,.07)}
h1{font-size:24px;line-height:1.5;margin:6px 0 6px}h2{font-size:18px;margin:22px 0 8px}
p{margin:0 0 12px;font-size:16px}ul,ol{margin:0 0 14px;padding-inline-start:22px}li{margin-bottom:6px;font-size:16px}
.lead{font-size:17px;font-weight:700;color:#12182a}
.date{color:#7a8496;font-size:13px;font-weight:700}
.item{border-top:1px dashed #e6e9f0;padding-top:16px;margin-top:16px}
.item h3{font-size:18.5px;margin:0 0 8px;line-height:1.55}
.item .rel{font-size:13px;font-weight:700;color:#c1272d;margin-top:6px;display:inline-block}
.srow{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:10px;box-shadow:0 2px 10px rgba(11,18,32,.05)}
.srow img{width:132px;height:69px;object-fit:cover;border-radius:8px;flex:none;background:#e9edf4}
.srow h4{margin:0 0 4px;font-size:15.5px;line-height:1.5}
.srow .m{font-size:12px;color:#7a8496;font-weight:700}
.dgroup{margin-top:20px}
.dgroup h2{font-size:15px;color:#5b6577;border-bottom:1px solid #e6e9f0;padding-bottom:6px}
.empty{color:#7a8496;font-size:14px}
footer{background:#0b1220;color:#c8d1e2;margin-top:34px}
footer .in{max-width:900px;margin:0 auto;padding:22px 16px;font-size:14px;display:flex;gap:18px;flex-wrap:wrap;justify-content:space-between}
footer a{color:#dfe5f1}footer .mail{color:#c9a227;font-weight:700}
@media(max-width:520px){.card{padding:18px 16px}h1{font-size:21px}.srow img{width:104px;height:58px}}`;

const nav = `<div class="top"><div class="in"><a href="/"><img src="/assets/wordmark.png" alt="الخبر دلوقتي"></a>
<div class="nav"><a href="/">الرئيسية</a><a href="/today">يوميات</a><a href="/prices">الذهب والعملات</a><a href="/archive">أرشيف</a><a href="/about">من نحن</a><a href="/contact">اتصل بنا</a></div></div></div>`;

const foot = `<footer><div class="in">
<div>الخبر دلوقتي — NEWS NOW<br><span style="font-size:13px;color:#8b95a7">أخبار عربية وعالمية، مترجمة ومؤكدة</span></div>
<div class="nav"><a href="/about">من نحن</a><a href="/contact">اتصل بنا</a><a href="/privacy">الخصوصية</a><a href="/terms">الشروط</a><a href="/archive">الأرشيف</a><a href="/today">يوميات</a></div>
<div>للتواصل: <span class="mail">${EMAIL}</span></div>
<div style="width:100%;border-top:1px solid #1c2740;padding-top:14px;margin-top:4px"><div style="font:800 12px Cairo,sans-serif;color:#8b95a7;margin-bottom:8px">الأقسام</div><nav class="nav">${Object.keys(CATMAP).map(c=>`<a href="/c/${slug(c)}">${esc(c)}</a>`).join("")}</nav></div>
</div></footer>`;

function page({ title, desc, path, body, ld, noindex }) {
  const url = BASE + path;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1567113628245960' crossorigin='anonymous'></script><meta name="viewport" content="width=device-width,initial-scale=1">${VERIFY ? "\n" + VERIFY : ""}
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="الخبر دلوقتي | NEWS NOW"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}/assets/og.png"><meta property="og:url" content="${url}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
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
</script><script>if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}</script><link rel="icon" href="/assets/logo-192.png"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap" rel="stylesheet">
<style>${css}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ""}</head><body>
${nav}<div class="wrap"><div class="card">${body}</div>
<div class="cats">${catList.map(c => `<a href="/c/${slug(c)}">${esc(c)}</a>`).join("")}</div>
</div>${foot}<!-- Cloudflare Web Analytics --><script defer src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "0087c299b3e4456d9a9a5f4d2e09bdc5"}'></script><!-- End Cloudflare Web Analytics --></body></html>`;
}

const org = { "@context": "https://schema.org", "@type": "NewsMediaOrganization", name: "الخبر دلوقتي", alternateName: "NEWS NOW", url: BASE, logo: { "@type": "ImageObject", url: BASE + "/assets/logo-192.png", width: 192, height: 192 }, email: EMAIL, description: "موقع إخباري عربي يكتب الأخبار العربية والعالمية بصياغته، ويحط القارئ المصري أول كل خبر." };
const catsNav = () => `<div class="cats">${catList.map(c => `<a href="/c/${slug(c)}">${esc(c)}</a>`).join("")}</div>`;

/* ---------------- static pages ---------------- */
fs.mkdirSync(SITE, { recursive: true });

fs.writeFileSync(SITE + "/privacy.html", page({
  title: "سياسة الخصوصية | الخبر دلوقتي", desc: "سياسة الخصوصية في موقع الخبر دلوقتي: أي بيانات بنجمعها، الكوكيز، خدمة الترجمة، والإعلانات.", path: "/privacy",
  ld: org,
  body: `<h1>سياسة الخصوصية</h1><p class="date">آخر تحديث: ٣٠ ديسمبر ٢٠٢٦</p>
<p class="lead">الخلاصة في سطر: الموقع مفيش فيه تسجيل ولا حسابات، ومش بنطلب منك أي بيانات شخصية عشان تقرا الأخبار. الإعلانات على الموقع ممكن تكون من Google AdSense أو شركاء تانيين، ودي بتحط كوكيز — وتقدر تتحكم فيها أو تلغيها.</p>

<h2>١. مين إحنا</h2>
<p>«الخبر دلوقتي» موقع إخباري عربي بينشر أخبار عربية وعالمية بصياغته. المسؤول عن المحتوى هو فريق التحرير، والتواصل بيتم على ${EMAIL}.</p>

<h2>٢. البيانات اللي بنجمعها</h2>
<ul>
<li><b>مفيش تسجيل ومفيش حسابات:</b> مش بنطلب اسم ولا إيميل ولا رقم تليفون عشان تقرا.</li>
<li><b>بيانات تشغيل عامة:</b> مزود الاستضافة (Cloudflare) بيسجل بيانات تقنية أساسية زي عنوان الـIP ونوع المتصفح ووقت الطلب، بشكل مستخدم في تأمين الموقع ومنع الهجوم، ومش بنستخدمها لتعريف شخص.</li>
<li><b>إحصاءات زوار مجهولة:</b> بنستخدم خدمة تحليل زيارات مجانية من مزود الاستضافة بتجمع أرقام مجمّعة (عدد الزيارات والصفحات ونوع الجهاز والبلد) من غير تعريف شخصي.</li>
<li><b>الإيميل:</b> لو كتبت لنا على ${EMAIL} بنشوف اسمك وإيميلك ورسالتك، وبنستخدمهم للرد عليك بس.</li>
</ul>

<h2>٣. الكوكيز</h2>
<p>الموقع نفسه مش بيحط كوكيز عشان تقرا الأخبار. الكوكيز بتيجي من الخدمات دي:</p>
<ul>
<li><b>الإعلانات:</b> مورّدو الإعلانات الخارجيون، ومنهم Google، بيستخدموا كوكيز لعرض إعلانات ليك بناءً على زياراتك السابقة للموقع ده أو مواقع تانية.</li>
<li><b>كوكي إعلانات جوجل:</b> استخدام جوجل لكوكي الإعلانات (DoubleClick DART cookie) بيمكّن جوجل وشركائها من عرض إعلانات لمستخدمي الموقع بناءً على زيارتهم للموقع ده ومواقع تانية على الإنترنت.</li>
<li><b>زرار «ترجمة لاي لغة»:</b> بيستخدم خدمة ترجمة Google، وسكربت بيتحمّل من سيرفرات جوجل وسياسة خصوصية جوجل بتنطبق عليه.</li>
<li><b>الخطوط:</b> الموقع بيستخدم خطوط Google Fonts، وده طلب عادي لملف خط.</li>
</ul>

<h2>٤. الإعلانات ومورّدو الإعلانات الخارجيون</h2>
<p>الموقع بيُعرض فيه إعلانات من شركات إعلانات خارجية (third-party vendors)، ومنهم Google. الشركات دي ممكن تستخدم كوكيز أو معرفات ويب أو تقنيات مشابهة عشان تجمع بيانات عن نشاطك في الموقع وفي مواقع تانية، وده بيستخدم لعرض إعلانات مناسبة لاهتماماتك وقياس كفاءة الإعلانات.</p>
<p><b>إزاي تلغي التخصيص أو تمنع الكوكيز:</b></p>
<ul>
<li>تقدر تلغي تخصيص إعلانات جوجل من: <a href="https://adssettings.google.com" rel="nofollow noopener" target="_blank">https://adssettings.google.com</a></li>
<li>تقدر تلغي كوكيز مورّدي الإعلانات التانيين من: <a href="https://www.aboutads.info/choices/" rel="nofollow noopener" target="_blank">https://www.aboutads.info/choices/</a> أو <a href="https://www.youronlinechoices.com" rel="nofollow noopener" target="_blank">https://www.youronlinechoices.com</a></li>
<li>تقدر تمنع أو تمسح الكوكيز من إعدادات المتصفح، والموقع هيفضل شغال. لو منعت الكوكيز، ممكن تشوف إعلانات أقل تخصيصًا.</li>
<li>سياسة خصوصية جوجل وشروطها: <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow noopener" target="_blank">https://policies.google.com/technologies/partner-sites</a></li>
</ul>

<h2>٥. حقوق المحتوى</h2>
<p>المحتوى مكتوب بصياغة الموقع، وكل خبر بيتحقق منه من أكتر من مصدر مستقل قبل النشر. الرسوم المصاحبة للأخبار من إعداد الموقع، ومش صور من مواقع تانية. لو صاحب حق شايف إن في محتوى لازم يتعدل أو يتشال، يكتب لنا وهنراجع بسرعة.</p>

<h2>٦. الأطفال</h2>
<p>الموقع مش موجّه للأطفال تحت 13 سنة، ومش بنجمع بيانات عنهم عن قصد.</p>

<h2>٧. تغييرات على السياسة</h2>
<p>لو غيرنا حاجة في الصفحة دي، بنحدّث تاريخ «آخر تحديث» فوق. استمرارك في استخدام الموقع بعد التحديث معناه إنك موافق على النسخة الجديدة.</p>

<h2>٨. تواصل</h2>
<p>أي سؤال عن الخصوصية: <b>${EMAIL}</b>.</p>` }));

fs.writeFileSync(SITE + "/terms.html", page({
  title: "شروط الاستخدام | الخبر دلوقتي", desc: "شروط استخدام موقع الخبر دلوقتي: ملكية المحتوى، الرسوم، التصحيح، الإعلانات، والتعديلات.", path: "/terms",
  ld: org,
  body: `<h1>شروط الاستخدام</h1><p class="date">آخر تحديث: ٣٠ ديسمبر ٢٠٢٦</p>
<p class="lead">استخدامك للموقع معناه إنك موافق على الشروط دي. لو مش موافق، مش مشكلة — بس بلاش تستخدمه.</p>

<h2>١. المحتوى</h2>
<p>كل ما هو منشور على «الخبر دلوقتي» مكتوب بصياغة الموقع: العناوين والنصوص والملخصات والرسوم. ممنوع نسخ المحتوى أو إعادة نشره أو استخدامه تجاريًا من غير إذن مكتوب. الاقتباس القصير مسموح بشرط ذكر اسم الموقع ولينك الصفحة.</p>

<h2>٢. الصور والرسوم</h2>
<p>الصور المصاحبة للأخبار إما صور حرة الترخيص من Wikimedia Commons (ملكية عامة أو CC0 أو CC BY أو CC BY-SA)، وبنكتب تحت كل صورة اسم المصور والترخيص ولينك المصدر، وإما صور من إنتاج الموقع. مفيش صور منشورة من مواقع أو وكالات إخبارية تانية.</p>
<p>لو خبر مالوش صورة حرة مناسبة، بنستخدم رسمًا توضيحيًا من إعداد الموقع ومكتوب تحته «رسم توضيحي» عشان القارئ يعرف إنه مش صورة من الحدث.</p>
<p>لو ظهر إن صورة اتنشرت بحقوق مش سليمة، بنشيلها فورًا وبنسيب مكانها الرسم التوضيحي، وبنرد على أي شكوى حقوق على إيميل الموقع.</p>

<h2>٣. دقة المحتوى</h2>
<p>بنتحرى الدقة ونتحقق من مصدرين مستقلين قبل النشر، لكن الأخبار بتتغير، وممكن يحصل خطأ أو يتأخر تحديث. المحتوى مش نصيحة قانونية أو مالية أو طبية، والقرارات اللي بتاخدها بناءً عليه مسؤوليتك.</p>

<h2>٤. التصحيح</h2>
<p>لو لقيت خطأ، ابعت على ${EMAIL} وهنراجع. التصحيح بيتنشر في نفس صفحة الخبر مع الإشارة إنه اتعدّل.</p>

<h2>٥. الإعلانات</h2>
<p>الموقع بيعرض إعلانات من شركات خارجية زي Google AdSense. إحنا مش مسؤولين عن محتوى المواقع اللي بتوصلها الإعلانات، وتفاصيل الكوكيز والتخصيص موجودة في <a href="/privacy">سياسة الخصوصية</a>.</p>

<h2>٦. الروابط الخارجية</h2>
<p>لو فيه لينك لموقع تاني (زي صفحات إعدادات جوجل)، إحنا مش مسؤولين عن محتواه أو سياسته.</p>

<h2>٧. تغييرات</h2>
<p>ممكن نحدّث الشروط، وبنكتب تاريخ التحديث فوق. استمرارك في الاستخدام بعد التحديث معناه الموافقة على النسخة الجديدة.</p>

<h2>٨. تواصل</h2>
<p><b>${EMAIL}</b></p>` }));

fs.writeFileSync(SITE + "/about.html", page({
  title: "من نحن | الخبر دلوقتي", desc: "مين بيحرر الخبر دلوقتي، وإزاي بنختار الأخبار ونتحقق منها ونكتبها بصياغتنا.", path: "/about",
  ld: org,
  body: `<h1>من نحن</h1><p class="date">آخر تحديث: ٢٥ ديسمبر ٢٠٢٦</p>
<p class="lead">«الخبر دلوقتي» موقع إخباري عربي مستقل، بيكتب أخباره بصياغته هو، وبيحط القارئ المصري أول كل خبر.</p>

<h2>إيه اللي بنقدمه</h2>
<p>بنغطي الأخبار المصرية أولًا، وبعدها الإقليمية والعالمية. كل خبر بنكتبه من أول وجديد: ملخص قصير، ومقال من ٢٠٠ لـ٣٠٠ كلمة، وفقرة <b>«ليه يهم القارئ المصري»</b> بتشرح الصلة والتبعات. الموقع بيقدم كمان متابعة يومية لأسعار الذهب والعملات، وأرشيف لكل الأخبار اللي اتنشرت.</p>

<h2>إمتى بدأنا</h2>
<p>انطلق الموقع في ديسمبر ٢٠٢٦، وبيتنشر عليه أخبار جديدة على مدار اليوم.</p>

<h2>التزامنا بالدقة</h2>
<p>الخبر مش بيتنشر غير لما يظهر في <b>مصدرين مستقلين على الأقل</b>. ولو المصادر اختلفت في رقم أو اسم، بنشيل الرقم أو نعرضه كمدى بدل ما نخمّنه. كل الأرقام اللي في النص موجودة زي ما وردت في المصادر، ومفيش أسماء مصادر ولا لينكات في المقال.</p>

<h2>الصور</h2>
<p>بنستخدم صور حرة الترخيص من ويكيميديا كومنز أو صور من إنتاجنا، وبنكتب تحت كل صورة اسم المصور والترخيص. مفيش صورة منشورة من موقع تاني.</p>

<h2>مين المسؤول عن المحتوى</h2>
<p>المحتوى مسؤول عنه <b>محرر مسؤول</b> بيشرف على اختيار الأخبار والتحقق منها وكتابتها، ومعه فريق تحرير صغير. أي استفسار تحريري أو تصحيح بيوصل على إيميل الموقع وبيتراجع من المحرر المسؤول.</p>

<h2>التصحيح</h2>
<p>لو غلطنا في خبر، بنصحّحه في نفس الصفحة وبنوضح إنه اتعدّل. التصحيح بيتبعت على إيميل الموقع وبيتراجع في نفس اليوم لو الخبر لسه جديد.</p>

<h2>التواصل</h2>
<p>أي سؤال أو ملاحظة: <b><a href="mailto:${EMAIL}">${EMAIL}</a></b> — أو من <a href="/contact">صفحة اتصل بنا</a>.</p>` }));

fs.writeFileSync(SITE + "/contact.html", page({
  title: "اتصل بنا | الخبر دلوقتي", desc: "تواصل مع فريق الخبر دلوقتي: تصحيح خبر، ملاحظة، أو شكوى محتوى. الرد خلال ٤٨ ساعة.", path: "/contact",
  ld: org,
  body: `<h1>اتصل بنا</h1><p class="date">آخر تحديث: ٢٥ ديسمبر ٢٠٢٦</p>
<p class="lead">أسهل وأسرع طريقة للتواصل هي الإيميل. بنقرا كل رسالة، والرد بيتم خلال <b>٤٨ ساعة</b>.</p>

<h2>الإيميل</h2>
<p style="font-size:20px;font-weight:800"><a href="mailto:${EMAIL}?subject=%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D9%86%20%D9%85%D9%88%D9%82%D8%B9%20%D8%A7%D9%84%D8%AE%D8%A8%D8%B1%20%D8%AF%D9%84%D9%88%D9%82%D8%AA%D9%8A">${EMAIL}</a></p>

<h2>نموذج سريع</h2>
<p style="font-size:14.5px;color:#5b6475">اكتب رسالتك هنا، والزرار هيفتح برنامج الإيميل عندك والرسالة جاهزة للإرسال.</p>
<form id="cf" style="display:grid;gap:10px;max-width:520px;margin:10px 0 6px">
  <input id="cfn" type="text" placeholder="اسمك (اختياري)" style="padding:11px 13px;border:1px solid #d7dce6;border-radius:10px;font:inherit">
  <input id="cfe" type="email" placeholder="إيميلك للرد" style="padding:11px 13px;border:1px solid #d7dce6;border-radius:10px;font:inherit">
  <textarea id="cfm" rows="5" placeholder="رسالتك" style="padding:11px 13px;border:1px solid #d7dce6;border-radius:10px;font:inherit;resize:vertical"></textarea>
  <button type="submit" style="padding:12px 18px;border:0;border-radius:10px;background:#c1272d;color:#fff;font:inherit;font-weight:800;cursor:pointer">افتح الإيميل وابعت</button>
</form>
<script>(function(){var f=document.getElementById('cf');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var n=document.getElementById('cfn').value.trim(),m=document.getElementById('cfe').value.trim(),b=document.getElementById('cfm').value.trim();var s=encodeURIComponent('تواصل من موقع الخبر دلوقتي')+'&body='+encodeURIComponent((b||'')+'\n\n---\n'+(n?'الاسم: '+n+'\n':'')+(m?'إيميل الرد: '+m:''));window.location.href='mailto:${EMAIL}?subject='+s;});})();</script>

<h2>اكتب لنا لو</h2>
<ul>
<li><b>لقيت خطأ في خبر:</b> اكتب لينك الخبر، والجزء الغلط، والمصدر الصح لو متاح.</li>
<li><b>عندك خبر أو معلومة:</b> اكتب التفاصيل والوقت والمكان، وإحنا بنتحقق قبل النشر.</li>
<li><b>عندك شكوى محتوى أو حقوق:</b> اكتب لينك الصفحة ووصف المشكلة، وهنراجع ونرد.</li>
<li><b>عايز تكلم فريق التحرير:</b> اكتب الموضوع، وهنرد على نفس الإيميل.</li>
</ul>

<h2>معلومات تساعدنا نرد أسرع</h2>
<ul>
<li>لينك الصفحة على الموقع.</li>
<li>وقت ملاحظتك (بتوقيت القاهرة).</li>
<li>لو الموضوع تقني: نوع المتصفح والموبايل.</li>
</ul>

<p class="date" style="margin-top:18px">الموقع: mostafa-news.pages.dev</p>` }));

/* ---------------- daily editorial (original content) ---------------- */
const editions = (daily.editions || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
const storyByLink = {};
d.stories.forEach(s => { storyByLink[s.link] = s; });
function relLink(it) {
  if (!it.link || !storyByLink[it.link]) return "";
  return `<a class="rel" href="/s/${sid(it.link)}">اقرأ الخبر كامل ←</a>`;
}
function editionBody(e) {
  return `<h1>${esc(e.title)}</h1><p class="date">${esc(e.dateLabel || e.date)} · تحرير: الخبر دلوقتي</p>
<p class="lead">${esc(e.intro)}</p>
${(e.items || []).map(it => `<div class="item"><h3>${esc(it.headline)}</h3>${String(it.body || "").split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("")}${relLink(it)}</div>`).join("")}
${e.closing ? `<div class="item"><h3>اللي بنراقبه بعد كده</h3><p>${esc(e.closing)}</p></div>` : ""}`;
}
if (editions.length) {
  const latest = editions[0];
  fs.mkdirSync(SITE + "/today", { recursive: true });
  editions.forEach(e => {
    fs.writeFileSync(SITE + "/today/" + e.date + ".html", page({
      title: e.title + " | ملخص اليوم — الخبر دلوقتي", desc: (e.intro || "").slice(0, 180), path: "/today/" + e.date,
      ld: { "@context": "https://schema.org", "@type": "NewsArticle", headline: e.title, datePublished: e.date + "T06:00:00+02:00", dateModified: e.date + "T06:00:00+02:00", inLanguage: "ar", articleSection: "ملخص اليوم", author: { "@type": "Organization", name: "الخبر دلوقتي" }, publisher: { "@type": "Organization", name: "الخبر دلوقتي", logo: { "@type": "ImageObject", url: BASE + "/assets/logo-192.png" } }, mainEntityOfPage: BASE + "/today/" + e.date, image: BASE + "/assets/og.png", description: (e.intro || "").slice(0, 180) },
      body: editionBody(e) + (editions.length > 1 ? `<p class="date" style="margin-top:20px">أعداد سابقة: ${editions.filter(x => x.date !== e.date).map(x => `<a href="/today/${x.date}">${esc(x.dateLabel || x.date)}</a>`).join(" · ")}</p>` : "")
    }));
  });
  fs.writeFileSync(SITE + "/today.html", page({
    title: "ملخص اليوم | الخبر دلوقتي", desc: "ملخص يومي تحريري من الخبر دلوقتي: أهم ٣ أخبار وتحليلها في سياقها المصري والإقليمي.", path: "/today",
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "ملخص اليوم", url: BASE + "/today", inLanguage: "ar", isPartOf: { "@type": "WebSite", name: "الخبر دلوقتي", url: BASE } },
    body: editionBody(latest) + (editions.length > 1 ? `<p class="date" style="margin-top:20px">أعداد سابقة: ${editions.slice(1).map(x => `<a href="/today/${x.date}">${esc(x.dateLabel || x.date)}</a>`).join(" · ")}</p>` : "")
  }));
}

/* ---------------- category pages ---------------- */
fs.mkdirSync(SITE + "/c", { recursive: true });
const row = s => `<div class="srow"><img src="/assets/sections/${slug(s.cat)}.webp" alt="" loading="lazy" width="132" height="69"><div><h4><a href="/s/${sid(s.link)}">${esc(s.ar.title)}</a></h4><div class="m">${esc(s.cat)}${s.country ? " · " + esc(s.country) : ""} · ${esc(dt(s.ts))}</div></div></div>`;
catList.forEach(c => {
  const list = d.stories.filter(s => s.cat === c).sort((a, b) => b.ts - a.ts);
  fs.writeFileSync(SITE + "/c/" + slug(c) + ".html", page({
    title: "أخبار " + c + " | الخبر دلوقتي", desc: `كل أخبار ${c} على الخبر دلوقتي، مترجمة للعربية ومتحقق منها من أكتر من مصدر.`, path: "/c/" + slug(c),
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "أخبار " + c, url: BASE + "/c/" + slug(c), inLanguage: "ar" },
    body: `<h1>أخبار ${esc(c)}</h1><p class="date">${list.length} خبر · آخر تحديث ${esc(dt(d.updated))}</p>
${list.map(row).join("")}
${catsNav()}`
  }));
});

/* ---------------- archive ---------------- */
const curIds = new Set(d.stories.map(s => sid(s.link)));
const oldPages = arch.filter(a => !curIds.has(a.id) && a.s && a.s.manual);
const groups = {};
d.stories.slice().sort((a, b) => b.ts - a.ts).forEach(s => { const k = dayKey(s.ts); (groups[k] = groups[k] || []).push(s); });
fs.writeFileSync(SITE + "/archive.html", page({
  noindex: true,
  title: "أرشيف الأخبار | الخبر دلوقتي", desc: "أرشيف كل الأخبار المنشورة على الخبر دلوقتي، مرتبة باليوم والتصنيف.", path: "/archive",
  ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "أرشيف الأخبار", url: BASE + "/archive", inLanguage: "ar" },
  body: `<h1>الأرشيف</h1><p class="date">${d.stories.length + oldPages.length} صفحة خبر · مرتبة بالأحدث</p>
${Object.keys(groups).map(k => `<div class="dgroup"><h2>${esc(k)}</h2>${groups[k].map(row).join("")}</div>`).join("")}
${oldPages.length ? `<div class="dgroup"><h2>صفحات سابقة</h2>${oldPages.map(a => `<div class="srow"><div><h4><a href="/s/${a.id}">${esc(a.title)}</a></h4><div class="m">${esc(a.label)}</div></div></div>`).join("")}</div>` : ""}
${catsNav()}`
}));


/* ---------------- gold & currency prices ---------------- */
if (true) { prices = prices || { gold:{}, fx:{}, notes:["الأسعار قيد التحديث، جرّب تحديث الصفحة بعد دقايق"], gold_read_at: Date.now(), fx_read_at: Date.now() };
  const T = ts => new Date(ts).toLocaleString("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "short", timeStyle: "short" });
  const GOLD_LABEL = { "24": "جرام الذهب عيار ٢٤", "21": "جرام الذهب عيار ٢١", "18": "جرام الذهب عيار ١٨", pound: "الجنيه الذهب" };
  const FX_LABEL = { USD: "الدولار الأمريكي", EUR: "اليورو", SAR: "الريال السعودي", AED: "الدرهم الإماراتي" };
  const fmt = v => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const goldRows = Object.keys(GOLD_LABEL).filter(k => prices.gold && prices.gold[k]).map(k => {
    const g = prices.gold[k];
    const range = g.low === g.high ? fmt(g.low) : fmt(g.low) + " — " + fmt(g.high);
    const many = g.low !== g.high;
    return `<tr><td>${GOLD_LABEL[k]}</td><td style="font-weight:800">${range} جنيه</td><td style="font-size:12.5px;color:#7a8496">${many ? "المدى بين المصدرين" : "حسب المصدر"}</td></tr>`;
  }).join("");
  const fxRows = Object.keys(FX_LABEL).filter(k => prices.fx && prices.fx[k]).map(k =>
    `<tr><td>${FX_LABEL[k]}</td><td style="font-weight:800">${fmt(prices.fx[k])} جنيه</td><td style="font-size:12.5px;color:#7a8496">سعر السوق</td></tr>`).join("");
  const nowTs = Date.now();
  const ageMin = ts => (ts ? Math.round((nowTs - ts) / 60000) : null);
  const goldAge = ageMin(prices.gold_read_at);
  const fxSrc = prices.fx_source_at || null;
  const fxAge = ageMin(fxSrc);
  const goldStamp = prices.stale_gold
    ? `الذهب — آخر قراءة ناجحة: ${T(prices.gold_read_at)} (المصادر مش متاحة في القراءة الأخيرة)`
    : `الذهب — آخر قراءة: ${T(prices.gold_read_at)}${goldAge !== null && goldAge < 60 ? " · لحظي" : ""}`;
  const fxStamp = fxSrc
    ? `العملات — سعر المصدر: ${T(fxSrc)} · آخر قراءة: ${T(prices.fx_read_at)}`
    : `العملات — آخر قراءة: ${T(prices.fx_read_at)}`;
  const fxWarn = (fxAge !== null && fxAge >= 60)
    ? `<p style="font-size:13.5px;color:#9a5b5b;margin:8px 0 0">سعر العملات فوق مصدره منشور الساعة ${T(fxSrc)}${fxAge >= 120 ? " (قبل " + Math.round(fxAge / 60) + " ساعة تقريبًا)" : ""}، وده مش سعر لحظي. بنكتبه بوقته الحقيقي لحد ما المصدر ينشر تحديث جديد.</p>`
    : "";
  fs.writeFileSync(SITE + "/prices.json", JSON.stringify(prices));
  fs.writeFileSync(SITE + "/prices.html", page({
    title: "أسعار الذهب والعملات في مصر | الخبر دلوقتي",
    desc: "أسعار جرام الذهب عيار ٢٤ و٢١ و١٨ والجنيه الذهب، والدولار واليورو والريال والدرهم بالجنيه المصري، بنقرأها كل ساعة من مصادر السوق وبنكتب وقت سعر المصدر ووقت القراءة.",
    path: "/prices",
    body: `<h1>الذهب والعملات</h1><p class="date">${goldStamp}</p><p class="date">${fxStamp}</p>${fxWarn}
<p class="lead">الأسعار دي بتتقرأ من مصادر السوق كل ساعة، وبتظهر هنا زي ما هي. لو المصدرين اختلفوا، بنكتب المدى بدل رقم واحد.</p>
<table style="width:100%;border-collapse:collapse;margin:14px 0">
<thead><tr><th style="text-align:right;padding:8px 0;border-bottom:1px solid #e6e9f0">الذهب</th><th style="text-align:right;border-bottom:1px solid #e6e9f0">السعر</th><th style="text-align:right;border-bottom:1px solid #e6e9f0">ملاحظة</th></tr></thead>
<tbody>${goldRows}</tbody></table>
<table style="width:100%;border-collapse:collapse;margin:14px 0">
<thead><tr><th style="text-align:right;padding:8px 0;border-bottom:1px solid #e6e9f0">العملة</th><th style="text-align:right;border-bottom:1px solid #e6e9f0">بالجنيه</th><th style="text-align:right;border-bottom:1px solid #e6e9f0">ملاحظة</th></tr></thead>
<tbody>${fxRows}</tbody></table>
<p style="font-size:14px;color:#7a8496">أسعار استرشادية، بتتغير على مدار اليوم، وقد تختلف من تاجر لآخر.</p>
${(prices.notes && prices.notes.length) ? `<p style="font-size:13px;color:#9a5b5b">ملاحظة تشغيلية: ${esc(prices.notes.join(" · "))}</p>` : ""}` }));
}

/* ---------------- ads.txt, robots.txt, sitemap.xml ---------------- */
fs.writeFileSync(SITE + "/ads.txt", "google.com, pub-1567113628245960, DIRECT, f08c47fec0942fa0\n");

fs.writeFileSync(SITE + "/robots.txt", `User-agent: *
Allow: /
Disallow: /posts.txt

Sitemap: ${BASE}/sitemap.xml
Sitemap: ${BASE}/sitemap-all.xml
Sitemap: ${BASE}/news-sitemap.xml
`);

/* ---------- Google News sitemap + RSS (only our own rewritten stories) ---------- */
const manualStories = d.stories.filter(s => s.manual).sort((a, b) => b.ts - a.ts);
const freshNews = manualStories.filter(s => Date.now() - s.ts < 48 * 3600 * 1000);
const newsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${freshNews.map(s => `  <url><loc>${BASE}/s/${sid(s.link)}</loc><news:news><news:publication><news:name>الخبر دلوقتي</news:name><news:language>ar</news:language></news:publication><news:publication_date>${new Date(s.ts).toISOString()}</news:publication_date><news:title>${esc(s.ar.title)}</news:title></news:news></url>`).join("\n")}
</urlset>`;
fs.writeFileSync(SITE + "/news-sitemap.xml", newsXml);

const rssItems = manualStories.slice(0, 30).map(s => {
  const img = s.manualImage ? ("/" + s.manualImage) : (s.realImg || "");
  return `<item><title>${esc(s.ar.title)}</title><link>${BASE}/s/${sid(s.link)}</link><guid isPermaLink="true">${BASE}/s/${sid(s.link)}</guid><pubDate>${new Date(s.ts).toUTCString()}</pubDate><description>${esc(s.ar.summary || "")}</description>${img ? `<enclosure url="${BASE}${img}" type="image/jpeg"/>` : ""}</item>`;
}).join("");
fs.writeFileSync(SITE + "/rss.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>الخبر دلوقتي</title><link>${BASE}</link><description>أخبار مصر والعالم بصياغتنا، مع صورة حقيقية لكل خبر.</description><language>ar</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
<atom:link href="${BASE}/rss.xml" rel="self" type="application/rss+xml"/>
${rssItems}
</channel></rss>`);
console.log("news-sitemap:", freshNews.length, "| rss items:", Math.min(manualStories.length, 30));

const urls = [
  ["/", d.updated], ["/world", d.updated], ["/today", d.updated], ["/archive", d.updated],
  ["/about", d.updated], ["/contact", d.updated], ["/privacy", d.updated], ["/terms", d.updated], ["/prices", d.updated],
  ...catList.map(c => ["/c/" + slug(c), d.updated]),
  ...editions.map(e => ["/today/" + e.date, Date.parse(e.date + "T06:00:00+02:00")]),
  ...d.stories.filter(s => s.manual).map(s => ["/s/" + sid(s.link), s.ts])
];
const iso = ts => new Date(ts).toISOString().slice(0, 10);
fs.writeFileSync(SITE + "/404.html", page({
  title: "الصفحة غير موجودة | الخبر دلوقتي", desc: "الصفحة اللي بتدور عليها مش موجودة.", path: "/404", noindex: true,
  body: `<h1>الصفحة مش موجودة</h1><p class="lead">اللينك اللي فتحته مش موجود أو اتشال. الأخبار الحالية على <a href="/">الصفحة الرئيسية</a>.</p>
<p><a class="back" href="/">← كل الأخبار</a></p>` }));
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, ts]) => `  <url><loc>${BASE}${p}</loc><lastmod>${iso(ts)}</lastmod><changefreq>${p === "/" || p === "/world" || p === "/archive" ? "hourly" : "weekly"}</changefreq></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(SITE + "/sitemap.xml", sitemapXml);
// alias: a second, freshly-submittable copy. Google's entry for /sitemap.xml has
// been stuck on "Couldn't fetch" since 24 Dec even though the file is valid and
// fetchable, and the console has no "remove sitemap" action left.
fs.writeFileSync(SITE + "/sitemap-all.xml", sitemapXml);
fs.writeFileSync(SITE + "/sitemap_index.xml", `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${BASE}/sitemap.xml</loc><lastmod>${iso(d.updated)}</lastmod></sitemap>
  <sitemap><loc>${BASE}/news-sitemap.xml</loc><lastmod>${iso(d.updated)}</lastmod></sitemap>
</sitemapindex>
`);

/* ---------- web app manifest + service worker (free, no third-party service) ---------- */
fs.writeFileSync(SITE + "/manifest.json", JSON.stringify({
  name: "الخبر دلوقتي | NEWS NOW",
  short_name: "الخبر دلوقتي",
  description: "أخبار مصر والعالم بصياغتنا، مع صورة لكل خبر.",
  lang: "ar", dir: "rtl",
  start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
  background_color: "#f5f6f9", theme_color: "#0b1220",
  icons: [
    { src: "/assets/logo-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/assets/logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/assets/logo.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ],
  shortcuts: [
    { name: "آخر الأخبار", url: "/" },
    { name: "الذهب والعملات", url: "/prices" },
    { name: "أخبار العالم", url: "/world" }
  ]
}, null, 1));

fs.writeFileSync(SITE + "/sw.js", `/* الخبر دلوقتي — service worker (offline shell + push handler) */
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
const CACHE = "khbr-now-v1";
const SHELL = ["/", "/assets/logo-192.png", "/assets/wordmark.png", "/manifest.json"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  const r = e.request;
  if (r.method !== "GET") return;
  let u;
  try { u = new URL(r.url); } catch (x) { return; }
  if (u.origin !== location.origin) return;
  if (r.mode === "navigate" || /\.html$/.test(u.pathname) || u.pathname === "/") {
    e.respondWith(fetch(r).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(r, copy); });
      return res;
    }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("/"); }); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) {
    return m || fetch(r).then(function (res) {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
      return res;
    });
  }));
});

/* push: the handler is ready; sending needs a push service (see report) */
self.addEventListener("push", function (e) {
  let d = { title: "الخبر دلوقتي", body: "في خبر جديد على الموقع", url: "/" };
  try { d = Object.assign(d, e.data.json()); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, icon: "/assets/logo-192.png", badge: "/assets/logo-192.png",
    dir: "rtl", lang: "ar", data: { url: d.url || "/" }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(clients.matchAll({ type: "window" }).then(function (list) {
    for (const c of list) { if (c.url.indexOf(url) > -1 && "focus" in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
`);
console.log("sitemap_index + manifest + sw written");

console.log("pages:", 4 + catList.length + 1 + editions.length + (editions.length ? 1 : 0), "| sitemap urls:", urls.length, "| categories:", catList.join(","), "| editions:", editions.length);
