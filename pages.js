// AdSense-readiness pages: privacy, terms, about, contact, today (original daily),
// archive, category pages, sitemap.xml, robots.txt, ads.txt
const fs = require("fs"), crypto = require("crypto");
const SITE = "/tmp/gen/site";
const BASE = "https://mostafa-news.pages.dev";
const d = JSON.parse(fs.readFileSync("/tmp/gen/feed.json", "utf8"));
let arch = [];
try { arch = JSON.parse(fs.readFileSync("/tmp/gen/archive.json", "utf8")); } catch (e) {}
let daily = { editions: [] };
try { daily = JSON.parse(fs.readFileSync("/tmp/gen/daily.json", "utf8")); } catch (e) {}
const EMAIL = "ghairqabillilhall@proton.me";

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
<div class="nav"><a href="/">الرئيسية</a><a href="/today">يوميات</a><a href="/archive">أرشيف</a><a href="/about">من نحن</a><a href="/contact">اتصل بنا</a></div></div></div>`;

const foot = `<footer><div class="in">
<div>الخبر دلوقتي — NEWS NOW<br><span style="font-size:13px;color:#8b95a7">أخبار عربية وعالمية، مترجمة ومؤكدة</span></div>
<div class="nav"><a href="/about">من نحن</a><a href="/contact">اتصل بنا</a><a href="/privacy">الخصوصية</a><a href="/terms">الشروط</a><a href="/archive">الأرشيف</a><a href="/today">يوميات</a></div>
<div>للتواصل: <span class="mail">${EMAIL}</span></div>
</div></footer>`;

function page({ title, desc, path, body, ld, noindex }) {
  const url = BASE + path;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="index,follow">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="الخبر دلوقتي | NEWS NOW"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}/assets/og.png"><meta property="og:url" content="${url}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="icon" href="/assets/logo-192.png"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800&display=swap" rel="stylesheet">
<style>${css}</style>${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ""}</head><body>
${nav}<div class="wrap"><div class="card">${body}</div>
<div class="cats">${catList.map(c => `<a href="/c/${slug(c)}">${esc(c)}</a>`).join("")}</div>
</div>${foot}</body></html>`;
}

const org = { "@context": "https://schema.org", "@type": "NewsMediaOrganization", name: "الخبر دلوقتي", alternateName: "NEWS NOW", url: BASE, logo: { "@type": "ImageObject", url: BASE + "/assets/logo-192.png", width: 192, height: 192 }, email: EMAIL, description: "موقع إخباري عربي يترجم وينشر الأخبار العربية والعالمية بالعربية والإنجليزية." };
const catsNav = () => `<div class="cats">${catList.map(c => `<a href="/c/${slug(c)}">${esc(c)}</a>`).join("")}</div>`;

/* ---------------- static pages ---------------- */
fs.mkdirSync(SITE, { recursive: true });

fs.writeFileSync(SITE + "/privacy.html", page({
  title: "سياسة الخصوصية | الخبر دلوقتي", desc: "سياسة الخصوصية في موقع الخبر دلوقتي: أي بيانات بنجمعها، الكوكيز، خدمة الترجمة، والإعلانات.", path: "/privacy",
  ld: org,
  body: `<h1>سياسة الخصوصية</h1><p class="date">آخر تحديث: ٢٣ ديسمبر ٢٠٢٦</p>
<p class="lead">الخلاصة في سطر: الموقع مفيش فيه تسجيل ولا حسابات، ومش بنطلب منك أي بيانات شخصية عشان تقرا الأخبار. الإعلانات على الموقع ممكن تكون من Google AdSense أو شركاء تانيين، ودي بتحط كوكيز — وتقدر تتحكم فيها أو تلغيها.</p>

<h2>١. مين إحنا</h2>
<p>«الخبر دلوقتي» موقع إخباري عربي بينشر أخبار عربية وعالمية، ومعاه نسخة إنجليزية لكل خبر. المسؤول عن المحتوى هو فريق التحرير، والتواصل بيتم على ${EMAIL}.</p>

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
  title: "شروط الاستخدام | الخبر دلوقتي", desc: "شروط استخدام موقع الخبر دلوقتي: المحتوى، الملكية، حدود المسؤولية، والتعديلات.", path: "/terms",
  ld: org,
  body: `<h1>شروط الاستخدام</h1><p class="date">آخر تحديث: 19 ديسمبر 2026</p>
<p class="lead">باستخدامك الموقع، إنت موافق على الشروط دي. لو مش موافق، استخدم مصدر تاني للأخبار.</p>

<h2>١. الاستخدام المسموح</h2>
<p>الموقع متاح للقراءة الشخصية. مسموح تشارك لينكات الأخبار. مش مسموح إعادة نشر المحتوى بشكل تجاري أو آلي (سكرابينج) أو إعادة بيعه من غير إذن مكتوب مننا.</p>

<h2>٢. طبيعة المحتوى</h2>
<ul>
<li>الأخبار بتتجمّع من مصادر صحفية معلنة، وبتتحقق من أكتر من مصدر مستقل قبل النشر، وبتترجم للعربية.</li>
<li>الرسوم المصاحبة للأخبار <b>رسوم توضيحية</b> من إعداد الموقع، ومش صور من الحدث، وده مكتوب تحت كل رسم.</li>
<li>الترجمة بتتم آلياً وبتراجع تحريرياً، وممكن يحصل اختلاف بسيط في الصياغة عن النص الأصلي.</li>
<li>الموقع مش بينشر خبر من مصدر واحد، ومش بينشر أرقام غير مؤكدة.</li>
</ul>

<h2>٣. التصحيحات</h2>
<p>لو ظهر خطأ في خبر، بنصححه أو بنشيله. اكتب لنا على <b>${EMAIL}</b> مع لينك الخبر وهنراجع.</p>

<h2>٤. حدود المسؤولية</h2>
<p>المحتوى للعلم العام. الموقع مش بيقدم نصيحة مالية أو قانونية أو طبية، ومش مسؤول عن قرارات اتاخدت بناءً على خبر منشور. بنتحرى الدقة، لكن مفيش ضمان إن كل التفاصيل صحيحة 100% في كل وقت.</p>

<h2>٥. الملكية الفكرية</h2>
<p>التصميم والتحرير والرسوم التوضيحية ملك الموقع. أسماء وعلامات المصادر والشركات المذكورة في الأخبار ملك أصحابها.</p>

<h2>٦. لينكات خارجية</h2>
<p>الموقع مش بينشر لينكات لمصادر الأخبار. لو ظهر لينك خارجي في صفحة (زي إعدادات إعلانات جوجل في سياسة الخصوصية)، إحنا مش مسؤولين عن محتواه.</p>

<h2>٧. التعديلات والقانون</h2>
<p>ممكن نعدّل الشروط دي في أي وقت، والتاريخ فوق بيتحدّث. الشروط دي بتخضع لقوانين جمهورية مصر العربية.</p>

<h2>٨. تواصل</h2>
<p><b>${EMAIL}</b></p>` }));

fs.writeFileSync(SITE + "/about.html", page({
  title: "من نحن | الخبر دلوقتي", desc: "مين فريق الخبر دلوقتي، وإزاي بنختار الأخبار ونتحقق منها ونترجمها ونرسمها.", path: "/about",
  ld: org,
  body: `<h1>من نحن</h1><p class="date">آخر تحديث: 19 ديسمبر 2026</p>
<p class="lead">«الخبر دلوقتي» موقع إخباري عربي بيحاول يعمل حاجة واحدة كويسة: إن القارئ العربي يلاقي اللي بيحصل في العالم دلوقتي، بلغته، ومن غير ما يقرا خبر مش متأكد منه.</p>

<h2>إزاي بنشتغل</h2>
<ol>
<li><b>المتابعة:</b> بنتابع عدد كبير من المصادر الإخبارية العربية والأجنبية على مدار اليوم.</li>
<li><b>التحقق:</b> الخبر مش بينشر غير لما يظهر في <b>مصدرين مستقلين على الأقل</b>. لو مصدر واحد بس، الخبر بيتحفظ في اللوج وبيتنشرش. الأخبار اللي فيها صيغة غير مؤكدة («أنباء عن»، «تقارير») أو أرقام مش متطابقة بتترفض.</li>
<li><b>الترجمة:</b> كل خبر ليه نسخة عربية ونسخة إنجليزية، والنسخة الأصلية بتظهر كاملة في صفحة الخبر.</li>
<li><b>الصورة:</b> بنستخدم رسم توضيحي من إعداد الموقع، وبنكتب تحته «رسم توضيحي» عشان محدش يفتكره صورة من الحدث.</li>
<li><b>النشر:</b> الصفحة بتتحدّث على مدار اليوم، وكل خبر ليه صفحة مستقلة بعنوانه ومقتطفه.</li>
</ol>

<h2>ليه مفيش لينكات للمصادر</h2>
<p>القرار ده تحريري: إحنا بنقدّم الخبر كامل ومترجم في صفحته، عشان القارئ يقرا الخبر عندنا مش يخرج لموقع تاني. التحقق من المصادر بيحصل جوه غرفة التحرير، والنتيجة إن اللي بينشر هو الخبر المؤكد بس.</p>

<h2>المحتوى اليومي</h2>
<p>جنب الأخبار، بنكتب <a href="/today">«ملخص اليوم»</a>: مادة تحريرية أصلية بتتكتب عندنا كل يوم، بتجمع أهم ٣ أخبار وتحللها في سياقها المصري والإقليمي. ده الجزء اللي بيشرح وجهة نظر الموقع، مش مجرد نقل.</p>

<h2>الإعلانات</h2>
<p>مفيش إعلانات على الموقع حالياً. لو أضفناها، هتكون واضحة ومفصولة عن المحتوى، وهنحدّث <a href="/privacy">سياسة الخصوصية</a>.</p>

<h2>تواصل</h2>
<p>تصحيح، ملاحظة، أو شكوى محتوى: <b>${EMAIL}</b></p>` }));

fs.writeFileSync(SITE + "/contact.html", page({
  title: "اتصل بنا | الخبر دلوقتي", desc: "تواصل مع فريق الخبر دلوقتي: تصحيح خبر، ملاحظة، أو شكوى محتوى.", path: "/contact",
  ld: org,
  body: `<h1>اتصل بنا</h1><p class="date">آخر تحديث: 19 ديسمبر 2026</p>
<p class="lead">أسهل وأسرع طريقة: إيميل. بنقرا كل رسالة، والرد عادةً خلال ٤٨ ساعة.</p>

<h2>الإيميل</h2>
<p style="font-size:20px;font-weight:800"><a href="mailto:${EMAIL}">${EMAIL}</a></p>

<h2>اكتب لنا لو</h2>
<ul>
<li><b>لقيت خطأ في خبر:</b> اكتب لينك الخبر، والجزء الغلط، والمصدر الصح لو متاح.</li>
<li><b>عندك خبر أو معلومة:</b> اكتب التفاصيل والوقت والمكان، وإحنا بنتحقق قبل النشر.</li>
<li><b>عندك شكوى محتوى أو حقوق:</b> اكتب لينك الصفحة ووصف المشكلة، وهنراجع ونرد.</li>
<li><b>عايز تتكلم مع فريق التحرير:</b> اكتب الموضوع، وهنرد على نفس الإيميل.</li>
</ul>

<h2>معلومات تساعدنا نرد أسرع</h2>
<ul>
<li>لينك الصفحة على الموقع.</li>
<li>وقت ملاحظتك (بتوقيت القاهرة).</li>
<li>لو الموضوع تقني (صفحة مش فاتحة، صورة مش ظاهرة): نوع المتصفح والموبايل.</li>
</ul>

<p class="date" style="margin-top:18px">العنوان: القاهرة، مصر · الموقع: mostafa-news.pages.dev</p>` }));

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
const row = s => `<div class="srow"><img src="/assets/thumb/${sid(s.link)}.jpg" alt="" loading="lazy" width="132" height="69"><div><h4><a href="/s/${sid(s.link)}">${esc(s.ar.title)}</a></h4><div class="m">${esc(s.cat)}${s.country ? " · " + esc(s.country) : ""} · ${esc(dt(s.ts))}</div></div></div>`;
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
const oldPages = arch.filter(a => !curIds.has(a.id));
const groups = {};
d.stories.slice().sort((a, b) => b.ts - a.ts).forEach(s => { const k = dayKey(s.ts); (groups[k] = groups[k] || []).push(s); });
fs.writeFileSync(SITE + "/archive.html", page({
  title: "أرشيف الأخبار | الخبر دلوقتي", desc: "أرشيف كل الأخبار المنشورة على الخبر دلوقتي، مرتبة باليوم والتصنيف.", path: "/archive",
  ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "أرشيف الأخبار", url: BASE + "/archive", inLanguage: "ar" },
  body: `<h1>الأرشيف</h1><p class="date">${d.stories.length + oldPages.length} صفحة خبر · مرتبة بالأحدث</p>
${Object.keys(groups).map(k => `<div class="dgroup"><h2>${esc(k)}</h2>${groups[k].map(row).join("")}</div>`).join("")}
${oldPages.length ? `<div class="dgroup"><h2>صفحات سابقة</h2>${oldPages.map(a => `<div class="srow"><div><h4><a href="/s/${a.id}">${esc(a.title)}</a></h4><div class="m">${esc(a.label)}</div></div></div>`).join("")}</div>` : ""}
${catsNav()}`
}));

/* ---------------- ads.txt, robots.txt, sitemap.xml ---------------- */
fs.writeFileSync(SITE + "/ads.txt", `# ads.txt — الخبر دلوقتي
# لا يوجد ناشر إعلاني معتمد حالياً، والموقع مش بيعرض إعلانات.
# لما يبقى في حساب AdSense معتمد، شيل علامة # من السطر اللي تحت وحط رقم الناشر (pub-...) بدل الأصفار.
# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
`);

fs.writeFileSync(SITE + "/robots.txt", `User-agent: *
Allow: /
Disallow: /posts.txt

Sitemap: ${BASE}/sitemap.xml
`);

const urls = [
  ["/", d.updated], ["/world", d.updated], ["/today", d.updated], ["/archive", d.updated],
  ["/about", d.updated], ["/contact", d.updated], ["/privacy", d.updated], ["/terms", d.updated],
  ...catList.map(c => ["/c/" + slug(c), d.updated]),
  ...editions.map(e => ["/today/" + e.date, Date.parse(e.date + "T06:00:00+02:00")]),
  ...d.stories.filter(s => s.manual).map(s => ["/s/" + sid(s.link), s.ts])
];
const iso = ts => new Date(ts).toISOString().slice(0, 10);
fs.writeFileSync(SITE + "/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, ts]) => `  <url><loc>${BASE}${p}</loc><lastmod>${iso(ts)}</lastmod><changefreq>${p === "/" || p === "/world" || p === "/archive" ? "hourly" : "weekly"}</changefreq></url>`).join("\n")}
</urlset>
`);
console.log("pages:", 4 + catList.length + 1 + editions.length + (editions.length ? 1 : 0), "| sitemap urls:", urls.length, "| categories:", catList.join(","), "| editions:", editions.length);
