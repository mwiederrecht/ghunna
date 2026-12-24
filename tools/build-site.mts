/**
 * Assemble the documentation site: bilingual (English at /, Arabic at /ar/),
 * fully static and crawlable, one shared shell.
 *
 *   npx tsx tools/build-site.mts     -> site/public/**.html + sitemap + robots
 *
 * Hand-written bodies live in site/pages/<lang>/<id>.html and begin with:
 *   <!-- title: Getting started -->
 * The nav id is the filename; the route and per-language labels come from NAV
 * below. Three pages are generated per language so they cannot drift from the
 * code: /rules (RULE_META + poems), /sources (poem transcriptions), /api (the
 * shipped .d.ts). {{recitations}} in a page becomes the table of
 * docs/riwayat/README.md, the one place where a recitation's status is stated. SEO: per-page <title>/description, canonical, Open Graph,
 * hreflang alternates, sitemap.xml, robots.txt.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { RULE_META } from "../src/rules/meta.js";
import type { HafsRuleId, RuleId } from "../src/annotation.js";

const SITE = "https://ghunna.com";
const OUT = "site/public";
const PAGES = "site/pages";
mkdirSync(OUT, { recursive: true });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
type Lang = "en" | "ar";

// ---- language framing ----
const LANG: Record<Lang, {
  htmlLang: string; dir: "ltr" | "rtl"; tag: string; nameFoot: string;
  switchLabel: string; footer: string;
}> = {
  en: {
    htmlLang: "en", dir: "ltr", tag: "the tajweed library", nameFoot: "ghunna",
    switchLabel: "العربية",
    footer: `<b>ghunna</b> (<span class="ar">غُنّة</span>): the nasal resonance of tajweed; the library is named for it. MIT license. Qurʾān text: Tanzil (carried intact, with attribution). Every rule cites its line.`,
  },
  ar: {
    htmlLang: "ar", dir: "rtl", tag: "مكتبة التجويد", nameFoot: "غُنّة",
    switchLabel: "English",
    footer: `<b>غُنّة</b>: الرنين الأنفي في التجويد، وبه سُمّيت المكتبة. رخصة MIT. النص القرآني: تنزيل (منقول كما هو مع النسبة). كلُّ حكمٍ يُحيل إلى بيته.`,
  },
};

// ---- navigation (routes + per-language labels) ----
const NAV: Array<{ group: Record<Lang, string>; items: Array<{ id: string; route: string; label: Record<Lang, string> }> }> = [
  { group: { en: "The library", ar: "المكتبة" }, items: [
    { id: "index", route: "/", label: { en: "Overview", ar: "نظرة عامة" } },
    { id: "start", route: "/start", label: { en: "Getting started", ar: "البداية" } },
    { id: "api", route: "/api", label: { en: "API reference", ar: "مرجع الواجهة" } },
    { id: "architecture", route: "/architecture", label: { en: "Architecture", ar: "البنية" } },
  ]},
  { group: { en: "The rules", ar: "الأحكام" }, items: [
    { id: "rules", route: "/rules", label: { en: "Rule catalog", ar: "فهرس الأحكام" } },
    { id: "waqf", route: "/waqf", label: { en: "The waqf model", ar: "نموذج الوقف" } },
    { id: "recitations", route: "/recitations", label: { en: "The recitations", ar: "الروايات" } },
    { id: "sources", route: "/sources", label: { en: "The sources", ar: "المصادر" } },
  ]},
  { group: { en: "Verification", ar: "التحقّق" }, items: [
    { id: "verification", route: "/verification", label: { en: "Method and results", ar: "المنهج والنتائج" } },
    { id: "residue", route: "/residue", label: { en: "The residue", ar: "مواضع الاختلاف" } },
    { id: "assumptions", route: "/assumptions", label: { en: "Assumptions", ar: "الافتراضات" } },
  ]},
];
const ROUTE: Record<string, string> = {};
const TITLE: Record<Lang, Record<string, string>> = { en: {}, ar: {} };
for (const g of NAV) for (const it of g.items) {
  ROUTE[it.id] = it.route;
  TITLE.en[it.id] = it.label.en; TITLE.ar[it.id] = it.label.ar;
}

// per-page meta descriptions (own description per page is an SEO signal)
const DESC: Record<Lang, Record<string, string>> = {
  en: {
    index: "ghunna, the tajweed library: a derivation engine for classical tajweed. Vocalized Uthmani text in, rule annotations out, every span cited to the line of Tuhfat al-Atfal or al-Muqaddimah al-Jazariyyah.",
    start: "Install ghunna and annotate a verse. Options, input contract, the whole-verse output shape, and the per-letter view with annotationsAt.",
    api: "The full ghunna API, reproduced from the shipped TypeScript declaration files so the reference cannot drift from the code.",
    architecture: "How the ghunna engine is built: a letter model, a rule interpreter, and declarative rule data with citations. Zero runtime dependencies.",
    rules: "Every tajweed rule ghunna derives, generated from RULE_META: Arabic name, transliteration, English and Arabic derivation, and the cited couplet.",
    waqf: "How ghunna models stopping (waqf). Several rules exist only at a pause and several die across one, so recitation context is a parameter, not a baked-in assumption.",
    recitations: "The seven transmitters ghunna reads beside Hafs: Warsh, Qalun, Shubah, al-Bazzi, Qunbul, al-Duri and al-Susi. How to call each, the text it needs, what was compared, and the limits.",
    sources: "The two source poems in full: Tuhfat al-Atfal and al-Muqaddimah al-Jazariyyah, the line-numbered citation targets for the rules of Hafs.",
    verification: "How ghunna's output was verified over the whole Qur'an against an independent dataset, with 99.8% agreement and every disagreement documented.",
    residue: "The 67 places where ghunna disagrees with the reference dataset, in six groups, each examined against the published tajweed literature, and the faults found in ghunna itself.",
    assumptions: "Every open scholarly or engineering question ghunna answered by adopting a policy, logged with the diff signature that would expose it if wrong.",
  },
  ar: {
    index: "غُنّة، مكتبة التجويد: محرّك يستنبط أحكام التجويد الكلاسيكي. يدخله النص العثماني المشكول فتخرج منه الأحكام، كلُّ موضعٍ مُحالٌ إلى بيته من تحفة الأطفال أو المقدمة الجزرية.",
    start: "تثبيت غُنّة واستنباط أحكام آية. الخيارات، وعقد الإدخال، وشكل مخرجات الآية كاملة، والعرض حرفًا حرفًا عبر annotationsAt.",
    api: "واجهة غُنّة كاملة، منقولة من ملفات التصريح التي تُشحن مع الحزمة، فلا يمكن للمرجع أن يفارق الكود.",
    architecture: "كيف بُني محرّك غُنّة: نموذج للحروف، ومفسّر للأحكام، وبيانات أحكام تصريحية مع الإحالات. بلا اعتماديّات وقت التشغيل.",
    rules: "كلُّ حكمٍ تستنبطه غُنّة، مُولَّدٌ من جدول الأحكام: الاسم العربي، ونقحرته، والاستنباط بالعربية والإنجليزية، والبيت المُحال إليه.",
    waqf: "كيف تنمذج غُنّة الوقف. بعض الأحكام لا يكون إلا عند الوقف وبعضها يزول به، فحال التلاوة معطًى لا افتراضٌ مُثبَّت.",
    recitations: "الرواة السبعة الذين تقرأ لهم غُنّة مع حفص: ورش وقالون وشعبة والبزي وقنبل والدوري والسوسي. كيف تُستدعى كل رواية، والنص الذي تحتاج إليه، وبماذا قورنت، وحدودها.",
    sources: "المنظومتان المصدر كاملتين: تحفة الأطفال والمقدمة الجزرية، وهما مرجع الإحالة المرقّم لأحكام رواية حفص.",
    verification: "كيف تم التحقق من مخرجات غُنّة على القرآن كاملًا بمقارنتها بمجموعة بيانات مستقلة، بنسبة اتفاق ٩٩٫٨٪ وتوثيق كل موضع اختلاف.",
    residue: "المواضع الـ٦٧ التي تخالف فيها غُنّة مجموعة البيانات المرجعية، في ست مجموعات، كلٌّ منها مبحوثٌ في المراجع المنشورة، ومعها الأخطاء التي وُجِدت في غُنّة نفسها.",
    assumptions: "كلُّ مسألةٍ علميةٍ أو هندسيةٍ مفتوحة أجابت عنها غُنّة بتبنّي سياسة، مُسجَّلةً مع أثرها المتوقَّع في المقارنة لو كانت خطأً.",
  },
};

// ---- poems ----
function poemLines(path: string): Map<number, string> {
  const out = new Map<number, string>();
  for (const line of readFileSync(path, "utf8").replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(/^(\d+)\. (.+)$/);
    if (m) out.set(Number(m[1]), m[2]!.replace(/\s*\*\*\*\s*/, " ۞ "));
  }
  return out;
}
const POEMS = {
  tuhfah: { name: "Tuḥfat al-Aṭfāl", nameAr: "تحفة الأطفال", lines: poemLines("docs/sources/tuhfah.md") },
  jazariyyah: { name: "al-Muqaddimah al-Jazariyyah", nameAr: "المقدمة الجزرية", lines: poemLines("docs/sources/jazariyyah.md") },
};

// ============ generated pages, per language ============
const T = (lang: Lang, en: string, ar: string) => (lang === "en" ? en : ar);

// ---- /rules ----
const GROUPS: Array<{ title: Record<Lang, string>; note: Record<Lang, string>; ids: RuleId[] }> = [
  { title: { en: "Nūn sākinah and tanwīn", ar: "النون الساكنة والتنوين" },
    note: { en: "The nūn sākinah family of Tuḥfat al-Aṭfāl: what happens to an unvoweled nūn, or to tanwīn, before each class of following letter.",
      ar: "أحكام النون الساكنة والتنوين من تحفة الأطفال: ما يعرض للنون الساكنة أو التنوين أمام كل صنفٍ من الحروف بعدها." },
    ids: ["izhar-halqi", "idgham-bighunnah", "izhar-mutlaq", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi"] },
  { title: { en: "Ghunnah", ar: "الغنّة" }, note: { en: "", ar: "" }, ids: ["ghunnah-mushaddadah"] },
  { title: { en: "Mīm sākinah", ar: "الميم الساكنة" }, note: { en: "", ar: "" }, ids: ["ikhfa-shafawi", "idgham-shafawi", "izhar-shafawi"] },
  { title: { en: "The lām rules", ar: "أحكام اللام" },
    note: { en: "The definite article before moon and sun letters, and the lām of lafẓ al-jalālah.",
      ar: "لام التعريف قبل الحروف القمرية والشمسية، ولام لفظ الجلالة." },
    ids: ["lam-qamariyyah", "lam-shamsiyyah", "lam-jalalah-tafkhim", "lam-jalalah-tarqiq"] },
  { title: { en: "Tafkhīm and tarqīq", ar: "التفخيم والترقيق" },
    note: { en: "The heaviness rules: the seven istiʿlāʾ letters, and the contextual rules of the rāʾ. Neither comparison dataset carries them; the library derives them from the letters and vowels.",
      ar: "أحكام التفخيم: حروف الاستعلاء السبعة، وأحكام الراء بحسب سياقها. ولا تحملها أيٌّ من مجموعتَي المقارنة، والمكتبة تستنبطها من الحروف والحركات." },
    ids: ["tafkhim-istila", "ra-tafkhim", "ra-tarqiq", "ra-takrir"] },
  { title: { en: "Articulation care", ar: "البيان" }, note: { en: "", ar: "" }, ids: ["bayan-dad-zha"] },
  { title: { en: "Adjacent-consonant idghām", ar: "إدغام المتماثلين والمتجانسين والمتقاربين" },
    note: { en: "Assimilation between neighboring consonants outside the nūn and mīm families.",
      ar: "الإدغام بين الحرفين المتجاورين في غير بابَي النون والميم." },
    ids: ["idgham-mithlayn", "idgham-mutajanisayn", "idgham-mutaqaribayn"] },
  { title: { en: "Qalqalah", ar: "القلقلة" }, note: { en: "", ar: "" }, ids: ["qalqalah-sughra", "qalqalah-kubra"] },
  { title: { en: "The madd family", ar: "المدود" },
    note: { en: "All madd classes, with the aqwā al-maddayn precedence rule applied when two causes compete for one madd letter.",
      ar: "أصناف المدّ كلها، مع تطبيق قاعدة أقوى المدَّين عند اجتماع سببين على حرف مدٍّ واحد." },
    ids: ["madd-tabii", "madd-badal", "madd-muttasil", "madd-munfasil", "madd-arid-lissukun", "madd-lin",
      "madd-lazim-kalimi-muthaqqal", "madd-lazim-kalimi-mukhaffaf", "madd-lazim-harfi-muthaqqal", "madd-lazim-harfi-mukhaffaf", "madd-iwad"] },
  { title: { en: "Stopping options and structure", ar: "أوجه الوقف والبنية" },
    note: { en: "Transmitted performance options at a stop, and the structural categories of the written text.",
      ar: "الأوجه المنقولة عند الوقف، والأصناف البنيوية للنص المكتوب." },
    ids: ["rawm", "ishmam", "waqf-ta-maftuha", "hamzat-wasl", "silent", "sakt"] },
];
{
  const covered = new Set(GROUPS.flatMap((g) => g.ids));
  const all = Object.keys(RULE_META);
  const missing = all.filter((r) => !covered.has(r as RuleId));
  if (missing.length) throw new Error(`rules page missing: ${missing.join(", ")}`);
  if (covered.size !== all.length) throw new Error("rules page lists unknown rules");
}
const isHafsRule = (id: RuleId): id is HafsRuleId => Object.hasOwn(RULE_META, id);
// What a rule leaves out: said on the site, beside the card's own template.
const EXTRA: Partial<Record<RuleId, Record<Lang, string>>> = {
  rawm: {
    en: "Not offered on a tāʾ marbūṭah, on a plural mīm, or on a vowel that is only there to reach the next word (قُلِ ٱللَّهُمَّ، يَوْمَئِذٍ). On the pronoun hāʾ the library follows the view Ibn al-Jazarī calls the most balanced: not after u, i, wāw or yāʾ. Other views are transmitted. A hāʾ that belongs to the word itself has it: fawākihu, wujūhu and wujūhi. So has yushāqqi (59:4), whose qāf is doubled. Version 0.2.0 lacked it on these four words and offered it wrongly on lākini and jāhidi before a connecting hamzah.",
    ar: "لا يُعرَض على التاء المربوطة، ولا على ميم الجمع، ولا على حركةٍ عارضةٍ للوصل (قُلِ ٱللَّهُمَّ، يَوْمَئِذٍ). وفي هاء الضمير تتبع المكتبةُ المذهبَ الذي عدّه ابن الجزري أعدلَ المذاهب: المنعُ بعد الضمّ والكسر والواو والياء، وفيها مذاهبُ أخرى منقولة. ويُعرَض على الهاء التي هي من أصل الكلمة: «فواكهُ» و«وجوهُ» و«وجوهِ»، وعلى «يُشَاقِّ» (٥٩:٤) لأن قافها مشدّدة. وكان الإصدار 0.2.0 لا يعرضه على هذه الكلمات الأربع، ويعرضه خطأً على «لكنِ» و«جاهدِ» قبل همزة الوصل.",
  },
  ishmam: {
    en: "Left out in the same places as rawm. It is also given at 12:11, inside the word تَأْمَ۫نَّا, whether one stops or not; rawm is transmitted there too and is not labelled. It is given on fawākihu and wujūhu, which version 0.2.0 lacked.",
    ar: "يمتنع حيث يمتنع الرَّوم. ويُذكَر أيضًا داخل كلمة تَأْمَ۫نَّا (١٢:١١) وصلًا ووقفًا؛ والرَّومُ منقولٌ فيها كذلك ولا تذكره المكتبة. ويُذكَر على «فواكهُ» و«وجوهُ»، وكان غائبًا عنهما في الإصدار 0.2.0.",
  },
  "waqf-ta-maftuha": {
    en: "Given only on the nouns the poem lists. Verbs that end in tāʾ (أَنْعَمْتَ، حَسُنَتْ، لَعَنَتْ) get no note, and neither does غَيَٰبَتِ (12:10, 12:15), which the list does not name.",
    ar: "يُذكَر في الأسماء التي عدّتها المنظومة وحدها. ولا تنبيهَ على الأفعال المنتهية بالتاء (أَنْعَمْتَ، حَسُنَتْ، لَعَنَتْ)، ولا على غَيَٰبَتِ (١٢:١٠ و١٢:١٥) لأن المنظومة لم تعدّها.",
  },
  sakt: {
    en: "Labelled at four places: 18:1, 36:52, 75:27 and 83:14. If one stops there instead, the label is not given. The silence at 69:28 is optional in transmission and is not labelled.",
    ar: "يُذكَر في أربعة مواضع: ١٨:١ و٣٦:٥٢ و٧٥:٢٧ و٨٣:١٤. فإن وُقِف عليها لم يُذكَر. والسكتُ في ٦٩:٢٨ جائزٌ في الرواية لا واجب، ولا تذكره المكتبة.",
  },
};
function ruleCard(id: RuleId, lang: Lang): string {
  if (!isHafsRule(id)) throw new Error("this rule is not part of the Ḥafṣ site catalog");
  const m = RULE_META[id];
  const src = POEMS[m.citation.text as keyof typeof POEMS];
  const couplets = m.citation.lines.map((n) => {
    const t = src.lines.get(n);
    return t ? `<div class="couplet">${esc(t)} <span class="ln">${n}</span></div>` : "";
  }).join("");
  const derivEn = `<div class="why">${esc(m.derivation)}</div>`;
  const derivAr = `<div class="why ar">${esc(m.derivationAr)}</div>`;
  return `<div class="rulecard" id="${id}">
  <div class="rn"><span class="ar">${esc(m.name.arabic)}</span><span class="id">${id}</span>${m.waqfDependent ? `<span class="badge">${T(lang, "waqf-dependent", "متعلّق بالوقف")}</span>` : ""}</div>
  <div class="tr">${esc(m.name.transliteration)} · ${esc(m.name.english)}</div>
  ${lang === "ar" ? derivAr + derivEn : derivEn + derivAr}${EXTRA[id] ? `
  <div class="why${lang === "ar" ? " ar" : ""}">${EXTRA[id][lang]}</div>` : ""}
  <div class="cite">${T(lang, src.name, src.nameAr)} ${m.citation.lines.join(", ")}</div>
  ${couplets}
</div>`;
}
function rulesBody(lang: Lang): string {
  const count = Object.keys(RULE_META).length + 2; // and the two single words
  let body = `<section style="padding-bottom: 8px">
  <p class="label">${T(lang, "Rule catalog", "فهرس الأحكام")} <span class="n">${count}</span></p>
  <h1>${T(lang, "Every rule, with its line.", "كلُّ حكمٍ ببيته.")}</h1>
  <p class="lede">${T(lang,
    "The cards on this page are generated from <code>RULE_META</code>, the table the package ships. Notes on what a rule leaves out, and the two labels at the end, are written by hand and describe version 1.0.0. The catalog is that of Ḥafṣ; the labels of the <a href=\"" + relHref(lang, "recitations") + "\">other recitations</a> carry their name and citation on the annotation itself.",
    "بطاقاتُ هذه الصفحة مُولَّدةٌ من <code>RULE_META</code>، الجدول الذي يُشحن مع الحزمة. أما التنبيهاتُ على ما يستثنيه الحكم، والحكمان في آخر الصفحة، فمكتوبةٌ باليد وتصف الإصدار 1.0.0. وهذا فهرسُ رواية حفص؛ وأحكامُ <a href=\"" + relHref(lang, "recitations") + "\">الروايات الأخرى</a> تحمل اسمها وإحالتها في الموضع نفسه.")}</p>
  <p>${T(lang,
    "Each entry gives the canonical Arabic name, transliteration and English gloss, the derivation template in English and Arabic, the citation into the source poem, and the cited couplets verbatim. In the templates, <code>{t}</code> is replaced with the trigger letters and <code>{n}</code> with the following letter at annotation time. Entries marked <i>waqf-dependent</i> change with the recitation mode described in <a href=\"" + relHref(lang, "waqf") + "\">the waqf model</a>.",
    "كلُّ مدخلٍ يذكر الاسم العربي المعتمد، ونقحرته وترجمته، وقالب الاستنباط بالعربية والإنجليزية، والإحالة إلى المنظومة، والبيت المُحال إليه نصًّا. في القوالب يحلّ <code>{t}</code> محلّ الحرف المُوجِب و<code>{n}</code> محلّ الحرف التالي عند الاستنباط. والمداخل الموسومة <i>متعلّق بالوقف</i> تتغيّر بحسب حال التلاوة الموصوفة في <a href=\"" + relHref(lang, "waqf") + "\">نموذج الوقف</a>.")}</p>
</section>
`;
  for (const g of GROUPS) {
    const anchor = g.title.en.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    body += `<section id="${anchor}">
  <h2>${T(lang, g.title.en, g.title.ar)}</h2>
  ${g.note[lang] ? `<p>${g.note[lang]}</p>` : ""}
  ${g.ids.map((id) => ruleCard(id, lang)).join("\n")}
</section>\n`;
  }
  const one = (id: string, name: string, tr: string, line: number, en: string, ar: string) => `<div class="rulecard" id="${id}">
  <div class="rn"><span class="ar">${name}</span><span class="id">${id}</span></div>
  <div class="tr">${tr}</div>
  <div class="why${lang === "ar" ? " ar" : ""}">${T(lang, en, ar)}</div>
  <div class="cite">${T(lang, "al-Shāṭibiyyah", "الشاطبية")} ${line}</div>
</div>`;
  body += `<section id="single-words">
  <h2>${T(lang, "Two labels for one word each", "حكمان لكلمةٍ واحدةٍ لكلٍّ منهما")}</h2>
  <p>${T(lang,
    "Ḥafṣ reads two words in a way of their own. They are not in <code>RULE_META</code>; the name and the citation are on the annotation itself.",
    "يقرأ حفصٌ كلمتين على وجهٍ يخصّهما. وليستا في <code>RULE_META</code>؛ والاسمُ والإحالةُ في الموضع نفسه.")}</p>
  ${one("imala-kubra", "إمالة كبرى", "imālah kubrā · full inclination", 311,
    "11:41, in مَجْر۪ىٰهَا: the fatḥah of the rāʾ and the alif after it are inclined toward kasrah and yāʾ.",
    "١١:٤١، في مَجْر۪ىٰهَا: تُمال فتحةُ الراء والألفُ بعدها نحو الكسرة والياء.")}
  ${one("tashil-hamzah", "تسهيل الهمزة", "tashīl · softened hamzah", 185,
    "41:44, in ءَا۬عْجَمِىٌّ: the second hamzah is read between a hamzah and an alif, with no lengthening.",
    "٤١:٤٤، في ءَا۬عْجَمِىٌّ: تُقرأ الهمزةُ الثانية بين الهمزة والألف، بلا مدّ.")}
</section>\n`;
  return body;
}

// ---- /sources ----
function sourcesBody(lang: Lang): string {
  const about: Record<"tuhfah" | "jazariyyah", Record<Lang, string>> = {
    tuhfah: {
      en: "By Sulaymān al-Jamzūrī (1198 AH). The standard introductory poem on the rules of nūn sākinah and tanwīn, mīm sākinah, ghunnah, the lām rules, adjacent-consonant idghām, and the madd family. Text from Arabic Wikisource (CC BY-SA), fetched 2026-07-11. The line numbers below are the citation targets used throughout the library.",
      ar: "لسليمان الجمزوري (١١٩٨ﻫ). المنظومة التعليمية المشهورة في أحكام النون الساكنة والتنوين، والميم الساكنة، والغنّة، وأحكام اللام، وإدغام المتجاورَين، والمدود. النص من ويكي مصدر العربية (رخصة CC BY-SA)، جُلب في ٢٠٢٦-٠٧-١١. وأرقام الأبيات أدناه هي مرجع الإحالة في المكتبة كلها.",
    },
    jazariyyah: {
      en: "By Ibn al-Jazarī (d. 833 AH), the central reference poem of tajweed: articulation points and attributes of the letters, tafkhīm and tarqīq, the rāʾ rules, ḍād and ẓāʾ, the kinds of stop, and the rules of the connective hamzah. Text from Arabic Wikisource (CC BY-SA), fetched 2026-07-11.",
      ar: "لابن الجزري (ت ٨٣٣ﻫ)، المنظومة المرجع في التجويد: مخارج الحروف وصفاتها، والتفخيم والترقيق، وأحكام الراء، والضاد والظاء، وأقسام الوقف، وأحكام همزة الوصل. النص من ويكي مصدر العربية (رخصة CC BY-SA)، جُلب في ٢٠٢٦-٠٧-١١.",
    },
  };
  let body = `<section style="padding-bottom: 8px">
  <p class="label">${T(lang, "The sources", "المصادر")}</p>
  <h1>${T(lang, "The two poems, in full.", "المنظومتان كاملتين.")}</h1>
  <p class="lede">${T(lang,
    "Every rule in the catalog of Ḥafṣ cites one of these two texts, to the line, except two labels for one word each, which cite al-Shāṭibiyyah (lines 185 and 311). The transcriptions below are the library's canonical citation targets. The seven other recitations cite al-Shāṭibiyyah and the books on it: <a href='https://github.com/mwiederrecht/ghunna/blob/main/docs/riwayat/README.md#sources'>the list, with the status of each</a>.",
    "كلُّ حكمٍ في الفهرس يُحيل إلى إحدى هاتين المنظومتين ببيته، إلا حكمين لكلمةٍ واحدةٍ لكلٍّ منهما يُحيلان إلى الشاطبية (البيتان ١٨٥ و٣١١). والنصّان أدناه هما مرجع الإحالة المعتمد. أما الروايات السبع الأخرى فتُحيل إلى الشاطبية وكتبها: <a href='https://github.com/mwiederrecht/ghunna/blob/main/docs/riwayat/README.md#sources'>القائمة وحالُ كلِّ كتاب</a>.")}</p>
  <p>${T(lang,
    "Hemistichs are separated by ۞. The transcriptions are also shipped in the repository under <code>docs/sources/</code>, and the rule catalog quotes the relevant couplets beside each rule.",
    "الأشطر مفصولة بعلامة ۞. والنصّان مشحونان أيضًا في المستودع تحت <code>docs/sources/</code>، وفهرس الأحكام يقتبس البيت المناسب بجانب كل حكم.")}</p>
</section>
`;
  for (const key of ["tuhfah", "jazariyyah"] as const) {
    const rows = [...POEMS[key].lines.entries()].map(([n, t]) => {
      const [a, b] = t.split(" ۞ ");
      return b !== undefined
        ? `<span class="h">${esc(a!)}</span><span class="h">${esc(b)}</span><span class="ln">${n}</span>`
        : `<span class="h wide">${esc(a!)}</span><span class="ln">${n}</span>`;
    }).join("\n    ");
    body += `<section id="${key}">
  <h2>${T(lang, POEMS[key].name, POEMS[key].nameAr)}</h2>
  <p>${about[key][lang]}</p>
  <div class="scroller"><div class="poem">
    ${rows}
  </div></div>
</section>\n`;
  }
  return body;
}

// ---- /api ----
function apiBody(lang: Lang): string {
  const index = readFileSync("dist/index.d.ts", "utf8").replace(/\r\n/g, "\n");
  const core = readFileSync("dist/core.d.ts", "utf8").replace(/\r\n/g, "\n");
  // the types both entries share are in a file of their own
  const sharedFile = /from '\.\/(core-[\w-]+)\.js'/.exec(core)?.[1];
  if (!sharedFile) throw new Error("dist/core.d.ts names no shared declaration file");
  const shared = readFileSync(`dist/${sharedFile}.d.ts`, "utf8").replace(/\r\n/g, "\n");
  return `<section style="padding-bottom: 8px">
  <p class="label">${T(lang, "API reference", "مرجع الواجهة")}</p>
  <h1>${T(lang, "The interface, verbatim.", "الواجهة نصًّا.")}</h1>
  <p class="lede">${T(lang,
    "The three blocks below are the declaration files the npm package ships, reproduced without editing. The reference cannot drift from the code because it is the code's own type declaration.",
    "الكتل الثلاث أدناه هي ملفّات التصريح التي تُشحن بها حزمة npm، منقولةً بلا تعديل. ولا يمكن للمرجع أن يفارق الكود لأنه تصريح الكود نفسه.")}</p>
  <p>${T(lang,
    "For a guided introduction, read <a href=\"" + relHref(lang, "start") + "\">getting started</a>. For the meaning of each rule identifier, see <a href=\"" + relHref(lang, "rules") + "\">the rule catalog</a>.",
    "لمدخلٍ موجَّه، اقرأ <a href=\"" + relHref(lang, "start") + "\">البداية</a>. ولمعنى كل مُعرِّف حكم، انظر <a href=\"" + relHref(lang, "rules") + "\">فهرس الأحكام</a>.")}</p>
</section>
<section id="entry-full">
  <h2>${T(lang, "The full entry: <code>ghunna</code>", "المدخل الكامل: <code>ghunna</code>")}</h2>
  <p>${T(lang,
    "Includes the bundled Qurʾān text (Tanzil Uthmani, carried intact). Adds <code>annotateVerse</code> and <code>getVerseText</code> on top of everything in the core entry.",
    "يتضمّن النص القرآني المُضمَّن (تنزيل العثماني، منقولًا كما هو). ويضيف <code>annotateVerse</code> و<code>getVerseText</code> فوق كل ما في المدخل الأساسي.")}</p>
  <pre><code>${esc(index.trim())}</code></pre>
</section>
<section id="entry-core">
  <h2>${T(lang, "The corpus-free entry: <code>ghunna/core</code>", "المدخل بلا مصحف: <code>ghunna/core</code>")}</h2>
  <p>${T(lang,
    "The engine, tokenizer, rule table, letter profiles and the parameters of Ḥafṣ, without the embedded text or the other recitations. Use <code>annotate(text)</code> with your own Tanzil-Uthmani-encoded input.",
    "المحرّك والمُقطِّع وجدول الأحكام وبطاقات الحروف ومعطيات رواية حفص، بلا نصٍّ مُضمَّن ولا روايات أخرى. استعمل <code>annotate(text)</code> مع نصٍّ من عندك بترميز تنزيل العثماني.")}</p>
  <pre><code>${esc(core.trim())}</code></pre>
</section>
<section id="shared-types">
  <h2>${T(lang, "The types both share", "الأنواع المشتركة بينهما")}</h2>
  <p>${T(lang,
    "The annotation, the tokenizer's letters, and the options of every recitation. The last line gives each name a short alias, which the two entries above turn back.",
    "نوعُ الموضع، وحروفُ المُقطِّع، وخياراتُ كلِّ رواية. والسطرُ الأخير يعطي كلَّ اسمٍ رمزًا قصيرًا يردّه المدخلان أعلاه إلى أصله.")}</p>
  <pre><code>${esc(shared.trim())}</code></pre>
</section>`;
}

// ---- the table of recitations, from docs/riwayat/README.md ----
const RECITATION_AR: Record<string, { name: string; text: string }> = {
  WARSH_AZRAQ: { name: "ورش عن نافع، من طريق الأزرق", text: "ورش، الإصدار 10" },
  QALUN: { name: "قالون عن نافع، من طريق أبي نشيط", text: "قالون، الإصدار 10" },
  SHUBAH: { name: "شعبة عن عاصم", text: "شعبة، الإصدار 08" },
  BAZZI: { name: "البزّي عن ابن كثير", text: "البزّي، الإصدار 07" },
  QUNBUL: { name: "قنبل عن ابن كثير", text: "قنبل، الإصدار 07" },
  DURI_ABU_AMR: { name: "الدوري عن أبي عمرو", text: "الدوري، الإصدار 09" },
  SUSI: { name: "السوسي عن أبي عمرو", text: "السوسي، الإصدار 09" },
};
const STATUS_AR: Record<string, string> = { compared: "قورنت" };
function recitationsTable(lang: Lang): string {
  const rows = readFileSync("docs/riwayat/README.md", "utf8").replace(/\r\n/g, "\n").split("\n")
    .filter((l) => /^\| .*`[A-Z_]+`/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  if (rows.length !== Object.keys(RECITATION_AR).length) throw new Error("docs/riwayat/README.md: unexpected table of recitations");
  const cells = rows.map(([name, exported, page, text, verses, status]) => {
    const id = exported!.replace(/`/g, ""), ar = RECITATION_AR[id];
    if (!ar || (lang === "ar" && !STATUS_AR[status!])) throw new Error(`no Arabic for ${id} or its status "${status}"`);
    const files = [...page!.matchAll(/\(([\w.-]+\.md)\)/g)].map((m) => m[1]!);
    const file = lang === "ar" ? files.at(-1)! : files[0]!;
    const json = /`([^`]+)`/.exec(text!)![1]!;
    return `<tr><td><a href="https://github.com/mwiederrecht/ghunna/blob/main/docs/riwayat/${file}">${T(lang, esc(name!), ar.name)}</a></td><td class="mono">${id}</td><td>${T(lang, esc(text!.split(",")[0]!), ar.text)}<br><span class="mono" dir="ltr">${json}</span></td><td class="mono">${verses}</td><td>${T(lang, esc(status!), STATUS_AR[status!] ?? "")}</td></tr>`;
  });
  return `<table class="canon">
    <tr><th>${T(lang, "recitation", "الرواية")}</th><th>${T(lang, "export", "الاسم في الكود")}</th><th>${T(lang, "KFGQPC text", "نص المجمع")}</th><th>${T(lang, "verses", "الآيات")}</th><th>${T(lang, "status", "الحال")}</th></tr>
    ${cells.join("\n    ")}
  </table>`;
}

// href helper: English routes at /, Arabic at /ar
function relHref(lang: Lang, id: string): string {
  const r = ROUTE[id]!;
  return lang === "en" ? r : (r === "/" ? "/ar/" : "/ar" + r);
}

// ---- the shell ----
const css = readFileSync("site/assets/site.css", "utf8").replace(/\r\n/g, "\n");

function rail(lang: Lang, current: string): string {
  const L = LANG[lang];
  const otherHref = current === "index"
    ? (lang === "en" ? "/ar/" : "/")
    : relHref(lang === "en" ? "ar" : "en", current);
  return `
<aside class="rail">
  <a class="wordmark" href="${lang === "en" ? "/" : "/ar/"}">ghunna<span class="dot" aria-hidden="true"></span></a>
  <div class="tag">${L.tag}</div>
  <a class="langswitch" href="${otherHref}" hreflang="${lang === "en" ? "ar" : "en"}">${L.switchLabel}</a>
  <nav>
  ${NAV.map((g) => `<h5>${g.group[lang]}</h5>
  ${g.items.map((it) =>
    `<a class="nav" href="${relHref(lang, it.id)}"${it.id === current ? ' aria-current="page"' : ""}>${it.label[lang]}</a>`).join("\n  ")}`).join("\n  ")}
  </nav>
  <div class="foot">
    <a href="https://github.com/mwiederrecht/ghunna">GitHub</a>
    <a href="https://www.npmjs.com/package/ghunna">npm</a>
    <a href="https://melissawiederrecht.com">Melissa Wiederrecht</a>
    <a href="https://spelling.school" title="English spelling practice, by the same author">Spelling.School</a>
  </div>
</aside>`;
}

// Cloudflare Pages adds its own visitor counter to every page it serves; a second
// one in this template would count each visit twice.
function shell(lang: Lang, id: string, titleText: string, body: string): string {
  const L = LANG[lang];
  const route = ROUTE[id] ?? "/";
  const canonEn = SITE + route;
  const canonAr = SITE + (route === "/" ? "/ar/" : "/ar" + route);
  const canonical = lang === "en" ? canonEn : canonAr;
  const desc = DESC[lang][id] ?? DESC[lang].index!;
  const title = `${titleText} · ${L.nameFoot}`;
  return `<!doctype html>
<html lang="${L.htmlLang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${canonEn}">
<link rel="alternate" hreflang="ar" href="${canonAr}">
<link rel="alternate" hreflang="x-default" href="${canonEn}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ghunna">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "ar_AR"}">
<meta property="og:locale:alternate" content="${lang === "en" ? "ar_AR" : "en_US"}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='34' fill='%2314684f'/></svg>">
<style>${css}</style>
</head>
<body>
${rail(lang, id)}
<main><div class="content">
${body}
<footer class="page-foot">
  <div class="rule-acc"></div>
  <p style="max-width:none">${L.footer}</p>
</footer>
</div></main>
</body>
</html>`;
}

// ============ build ============
let n = 0;
const routesBuilt: Array<{ route: string; lang: Lang }> = [];
for (const lang of ["en", "ar"] as Lang[]) {
  const dir = join(PAGES, lang);
  // write the generated pages into the language dir
  writeFileSync(join(dir, "rules.html"), `<!-- title: ${TITLE[lang].rules} -->\n` + rulesBody(lang));
  writeFileSync(join(dir, "sources.html"), `<!-- title: ${TITLE[lang].sources} -->\n` + sourcesBody(lang));
  writeFileSync(join(dir, "api.html"), `<!-- title: ${TITLE[lang].api} -->\n` + apiBody(lang));

  for (const f of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    const id = basename(f, ".html");
    const src = readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n");
    const head = src.match(/<!--\s*title:\s*([^|]+?)\s*(?:\|.*?)?-->/);
    const titleText = head ? head[1]! : (TITLE[lang][id] ?? id);
    const body = (head ? src.slice(src.indexOf("-->") + 3).trim() : src.trim()).replace("{{recitations}}", () => recitationsTable(lang));
    const outPath = lang === "en"
      ? join(OUT, id + ".html")
      : join(OUT, "ar", id === "index" ? "index.html" : id + ".html");
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, shell(lang, id, titleText, body));
    routesBuilt.push({ route: relHref(lang, id), lang });
    n++;
  }
}

// ---- sitemap.xml + robots.txt ----
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routesBuilt.map(({ route }) => `  <url><loc>${SITE}${route}</loc></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`${n} pages built into ${OUT} (en + ar); sitemap.xml + robots.txt written`);
