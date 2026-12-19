// Shared classifier: score-based, word-aware, used by gen.js and reclass.js
const CATS = {
  "رياضة": ["مباراة","الدوري","دورى","الأهلي","الزمالك","بيراميدز","الهلال","الترجي","لاعب","منتخب","كأس","ملعب","هدف","سموحة","فوز","تعادل","المونديال","أولمبي","انتقالات","مهاجم","مدرب","football","match","league","goal","club","sport","cup","olympic","transfer","striker","coach","fifa","uefa"],
  "اقتصاد": ["البنك المركزي","الدولار","الجنيه","التضخم","الفائدة","البورصة","استثمار","اقتصاد","اقتصادي","تصدير","واردات","الذهب","النفط","البترول","الغاز","شحن","أسعار","السوق","جمارك","رسوم","موازنة","استيراد","GDP","inflation","economy","bank","pound","market","invest","trade","oil","gold","tariff","shipping","gas","LNG","prices","stocks","recession","fed","currency","الفيدرالي","الاحتياطي","التجارة","صادرات","نمو","مليار","مليون دولار","ميزانية"],
  "تكنولوجيا": ["تطبيق","ذكاء اصطناعي","هاتف","أيفون","أندرويد","إنترنت","تقنية","روبوت","رقاقة","رقائق","شريحة","بيانات","سيبراني","منصة رقمية","AI","tech","Apple","Google","Microsoft","phone","app","software","cyber","chip","semiconductor","Huawei","Nvidia","OpenAI","startup","digital"],
  "فن": ["فيلم","مسلسل","مهرجان","فنان","فنانة","أغنية","حفل","سينما","دراما","مسرح","مخرج","أوسكار","ألبوم","نجمة","series","movie","actor","actress","music","concert","festival","Netflix","cinema","drama"],
  "سياسة": ["السيسي","الحكومة","البرلمان","وزير","رئيس الوزراء","انتخابات","قانون","محافظ","الخارجية","حزب","احتجاج","اعتقال","محكمة","قضية","حكم","مظاهرات","دبلوماسي","سفير","مجلس الأمن","عقوبات","حرب","هجوم","غارة","جيش","قوات","مسلح","مفاوضات","هدنة","الرئيس","الحوثي","إطلاق نار","Sisi","government","minister","parliament","election","president","court","protest","war","attack","strike","military","ceasefire","talks","sanction","police","verdict","indict"],
  "صحة": ["صحة","مستشفى","دواء","لقاح","مرض","طبيب","وباء","health","hospital","vaccine","disease","doctor","virus"],
  "عربي": ["الجامعة العربية","اللغة العربية","اليوم العالمي للعربية","الخليج","السعودية","الإمارات","قطر","الكويت","البحرين","عمان","اليمن","السودان","ليبيا","تونس","المغرب","الجزائر","لبنان","العراق","سوريا","الأردن","غزة","الضفة","القدس","رفح"],
  "عالمي": ["زلزال","إعصار","فيضان","حرائق","بركان","غرق","مهاجر","لاجئ","مناخ","طقس","فضاء","ناسا","earthquake","flood","hurricane","wildfire","climate","refugee","migrant","NASA","space"]
};
const ORDER = ["سياسة","اقتصاد","تكنولوجيا","رياضة","صحة","فن","عربي","عالمي"];

function isLatin(kw){ return /^[\x00-\x7F]+$/.test(kw); }
function hasWord(text, kw){
  const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = isLatin(kw)
    ? new RegExp("(^|[^A-Za-z])" + esc + "([^A-Za-z]|$)", "i")
    : new RegExp("(^|[^\\u0621-\\u064A])" + esc + "([^\\u0621-\\u064A]|$)");
  return re.test(text);
}

function classify(title, summary, defcat){
  const t = title || "";
  const b = t + " " + (summary || "");
  const score = {};
  for (const c of Object.keys(CATS)) {
    let s = 0;
    for (const kw of CATS[c]) {
      if (hasWord(t, kw)) s += 2;
      else if (hasWord(b, kw)) s += 1;
    }
    if (s) score[c] = s;
  }
  let best = "", bs = 0;
  for (const c of ORDER) if ((score[c] || 0) > bs) { bs = score[c]; best = c; }
  if (!best) return defcat || "أخبار";
  return best;
}
module.exports = { classify, CATS, ORDER };
