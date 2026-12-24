/** Possessive ya, Shatibiyyah 387–419 with al-Wafi. These records describe
 * named sites in aligned columns by Kufan verse, lexical stem and occurrence. */
export type YaVowel = "fath" | "sukun" | "omitted";
export interface IdafaSite {
  /** The vowel is for connected recitation; an established ya is sakin at a stop. */
  readonly surah: number;
  readonly kufanVerse: number;
  readonly stem: string;
  readonly phrase: string;
  readonly poemLines: readonly number[];
  readonly bazzi: readonly YaVowel[];
  readonly qunbul: readonly YaVowel[];
}
const site = (surah: number, kufanVerse: number, stem: string, phrase: string, poemLines: readonly number[], bazzi: YaVowel, qunbul: YaVowel = bazzi): IdafaSite => ({
  surah, kufanVerse, stem, phrase, poemLines, bazzi: [bazzi], qunbul: [qunbul],
});

/** Apply only to possessive ya sites in the chapter, after checking the
 * exceptions below. Wasl hamza means the underlying following hamza, not an
 * outcome mark in a printed edition. The poem separately names four agreed
 * sakin exceptions before fath hamza, outside its counted 99. */
export const IDAFA_GENERAL = [
  { context: "qat-hamza-fath", poemLines: [390, 391, 392, 393, 394, 395, 396, 397, 398, 399], bazzi: "fath", qunbul: "fath" },
  { context: "qat-hamza-kasr", poemLines: [400, 401, 402, 403, 404, 405], bazzi: "sukun", qunbul: "sukun" },
  { context: "qat-hamza-damm", poemLines: [405, 406], bazzi: "sukun", qunbul: "sukun" },
  { context: "wasl-hamza-with-article", poemLines: [407, 408, 409, 410], bazzi: "fath", qunbul: "fath" },
] as const;

/** Named exceptions and distinctive readings; long lists of identical
 * grammar are expanded by surah so repeated phrases remain distinguishable. */
export const IDAFA_SITES: readonly IdafaSite[] = [
  site(7, 143, "أرني", "arini anzur ilayk", [391], "sukun"),
  site(9, 49, "تفتني", "la taftinni ala fil-fitna", [391], "sukun"),
  site(19, 43, "فٱتبعني", "fattabini ahdika", [391], "sukun"),
  site(11, 47, "وترحمني", "wa-tarhamni akun", [391], "sukun"),
  site(40, 26, "ذروني", "dharuni aqtul musa", [392], "fath"),
  site(40, 60, "ٱدعوني", "uduni astajib lakum", [392], "fath"),
  site(2, 152, "فٱذكروني", "fadhkuruni adhkurkum", [392], "fath"),
  site(27, 19, "أوزعني", "awzini an ashkur", [392], "fath", "sukun"),
  site(46, 15, "أوزعني", "awzini an ashkur", [392], "fath", "sukun"),
  site(27, 40, "ليبلوني", "liyabluwani a-ashkur", [393], "sukun"),
  site(12, 108, "سبيلي", "sabili adu ila allah", [393], "sukun"),
  site(12, 36, "إني", "qala ahaduhuma inni arani", [394], "sukun"),
  site(12, 36, "إني", "qala al-akharu inni arani", [394], "sukun"),
  site(12, 80, "لي", "hatta yadhana li abi", [394], "sukun"),
  site(11, 78, "ضيفي", "fi dayfi alaysa", [394], "sukun"),
  site(20, 26, "لي", "yassir li amri", [394], "sukun"),
  site(18, 102, "دوني", "min duni awliya", [394], "sukun"),
  site(3, 41, "لي", "rabb ij-al li aya", [395], "sukun"),
  site(19, 10, "لي", "rabb ij-al li aya", [395], "sukun"),
  site(11, 29, "ولكني", "walakinni arakum", [395, 396], "fath", "sukun"),
  site(46, 23, "ولكني", "walakinni arakum", [395, 396], "fath", "sukun"),
  site(43, 51, "تحتي", "min tahti afala", [396], "fath", "sukun"),
  site(11, 84, "إني", "inni arakum bi-khayr", [396], "fath", "sukun"),
  site(11, 51, "فطرني", "fatarani afala", [396], "fath", "sukun"),
  site(12, 13, "ليحزنني", "layahzununi an tadhhabu", [397], "fath"),
  site(46, 17, "أتعدانني", "ataidanini an ukhraja", [397], "fath"),
  site(20, 125, "حشرتني", "hashartani ama", [397], "fath"),
  site(39, 64, "تأمروني", "tamurunni abudu", [397], "fath"),
  site(11, 92, "أرهطي", "arahti aazzu alaykum", [398], "fath"),
  site(40, 41, "لي", "ya qawmi ma li adukum", [398], "fath"),
  site(12, 46, "لعلي", "laalli arjiu", [398], "fath"),
  site(20, 10, "لعلي", "laalli atikum", [398], "fath"),
  site(28, 29, "لعلي", "laalli atikum", [398], "fath"),
  site(23, 100, "لعلي", "laalli amalu salihan", [398], "fath"),
  site(28, 38, "لعلي", "laalli attaliu", [398], "fath"),
  site(40, 36, "لعلي", "laalli ablughu al-asbab", [398], "fath"),
  site(9, 83, "معي", "maiya abadan", [398, 399], "fath"),
  site(67, 28, "معي", "maiya aw rahimana", [398, 399], "fath"),
  // The poem gives Ibn Kathīr both. Al-Wāfī on 399 divides them so.
  site(28, 78, "عندي", "ala ilmin indi a-walam", [399], "sukun", "fath"),
  site(71, 6, "دعاءي", "duai illa firara", [403], "fath"),
  site(12, 38, "ءاباءي", "millata abai ibrahima", [403], "fath"),
  site(39, 53, "يعبادي", "ya ibadi al-ladhina asrafu", [407, 408, 409, 410], "fath"),
  site(2, 124, "عهدي", "ahdi al-zalimin", [407, 408, 409, 410], "fath"),
  site(2, 258, "ربي", "rabbi alladhi yuhyi", [407, 408, 409, 410], "fath"),
  site(7, 146, "ءايتي", "ayati al-ladhina", [407, 408, 409, 410], "fath"),
  site(7, 33, "ربي", "rabbi al-fawahish", [407, 408, 409, 410], "fath"),
  site(14, 31, "لعبادي", "ibadi al-ladhina amanu", [407, 408, 409, 410], "fath"),
  site(19, 30, "ءاتىني", "atani al-kitaba", [407, 408, 409, 410], "fath"),
  site(21, 105, "عبادي", "ibadi al-salihun", [407, 408, 409, 410], "fath"),
  site(21, 83, "مسني", "massaniya al-durr", [407, 408, 409, 410], "fath"),
  site(29, 56, "يعبادي", "ya ibadi al-ladhina amanu", [407, 408, 409, 410], "fath"),
  site(34, 13, "عبادي", "ibadi al-shakur", [407, 408, 409, 410], "fath"),
  site(38, 41, "مسني", "massaniya al-shaytan", [407, 408, 409, 410], "fath"),
  site(39, 38, "أرادني", "aradaniya allahu", [407, 408, 409, 410], "fath"),
  site(67, 28, "أهلكني", "ahlakaniya allahu", [407, 408, 409, 410], "fath"),
  site(20, 30, "أخي", "akhi ushudd bihi azri", [411], "fath"),
  site(7, 144, "إني", "inni istafaituka", [411], "fath"),
  site(25, 27, "يليتني", "ya laytani ittakhadhtu", [411], "sukun"),
  site(20, 41, "لنفسي", "li-nafsi idhhab", [412], "fath"),
  site(20, 42, "ذكري", "fi dhikri idhhaba", [412], "fath"),
  site(25, 30, "قومي", "qawmi ittakhadhu", [412], "fath", "sukun"),
  site(61, 6, "بعدي", "min badi ismuhu ahmad", [412], "fath"),
  site(6, 162, "ومحياي", "wa-mahyaya", [413], "fath"),
  site(3, 20, "وجهي", "aslamtu wajhiya lillah", [414], "sukun"),
  site(6, 79, "وجهي", "wajjahtu wajhiya lilladhi", [414], "sukun"),
  site(71, 28, "بيتي", "bayti muminan", [414], "sukun"),
  site(2, 125, "بيتي", "bayti lil-taifin wal-akifin", [414], "sukun"),
  site(22, 26, "بيتي", "bayti lil-taifin wal-qaimin", [414], "sukun"),
  site(41, 47, "شركاءي", "ayna shurakai qalu adhannak", [415], "fath"),
  site(19, 5, "وراءي", "al-mawaliya min warai", [415], "fath"),
  // Al-Taysīr 1:225: the sukūn is the well-known way of al-Bazzī.
  { surah: 109, kufanVerse: 6, stem: "ولي", phrase: "wa-liya din", poemLines: [415], bazzi: ["sukun", "fath"], qunbul: ["sukun"] },
  site(6, 162, "ومماتي", "wa-mamati lillah", [416], "sukun"),
  site(29, 56, "أرضي", "inna ardi wasia", [416], "sukun"),
  site(6, 153, "صرطي", "wa-anna hadha sirati", [416], "sukun"),
  site(27, 20, "مالي", "ma li la ara al-hudhud", [416], "fath"),
  site(38, 23, "ولي", "wa-li najatun wahida", [417], "sukun"),
  site(14, 22, "لي", "wa-ma kana li alaykum", [417], "sukun"),
  site(38, 69, "لي", "ma kana li min ilm", [417], "sukun"),
  site(7, 105, "معي", "fa-arsil maiya bani israil", [417], "sukun"),
  site(9, 83, "معي", "lan tuqatilu maiya aduwwan", [417], "sukun"),
  site(18, 67, "معي", "maiya sabran first", [417], "sukun"),
  site(18, 72, "معي", "maiya sabran second", [417], "sukun"),
  site(18, 75, "معي", "maiya sabran third", [417], "sukun"),
  site(21, 24, "معي", "dhikru man maiya", [417], "sukun"),
  site(26, 62, "معي", "inna maiya rabbi", [417], "sukun"),
  site(28, 34, "معي", "fa-arsilhu maiya rida", [417], "sukun"),
  site(26, 118, "معي", "wa-najjini wa-man maiya min al-muminin", [417], "sukun"),
  site(44, 21, "لي", "wa-in lam tuminu li fat-ifazilun", [418], "sukun"),
  site(2, 186, "بي", "wal-yuminu bi", [418], "sukun"),
  site(43, 68, "يعباد", "ya ibadi la khawf", [418], "omitted"),
  site(20, 18, "ولي", "wa-li fiha maaribu", [419], "sukun"),
  { surah: 36, kufanVerse: 22, stem: "ومالي", phrase: "wa-ma liya la abudu", poemLines: [419], bazzi: ["fath"], qunbul: ["fath"] },
] as const;

// The other possessive stems before qat in the six classes of 390–419.
// Only accept possessive suffixes, never the root ya of a verb or a plural
// in construct (bani, zalimi, muttakhidhi, ...). Matching is against the
// aligned reference spelling. A phonetic hamza substitute is not a key.
// The farsh recapitulates the disputed ya sites by surah. Their totals
// follow the words enumerated in the poem, independently of the six classes.
export const IDAFA_RECAPS = [
  { surah: 2, poemLines: [545], count: 8 },
  { surah: 3, poemLines: [586], count: 6 },
  { surah: 7, poemLines: [713], count: 7 },
  { surah: 11, poemLines: [770,771], count: 18 },
  { surah: 12, poemLines: [785,786], count: 22 },
  { surah: 19, poemLines: [870], count: 6 },
  { surah: 26, poemLines: [931], count: 13 },
  { surah: 27, poemLines: [944], count: 5 },
  { surah: 28, poemLines: [951], count: 12 },
  { surah: 46, poemLines: [1037], count: 4 },
] as const;

const qatStems = new Set(("إني وإني فإني أني إنني لي وربي ربي مني معي بي أبي أرىني بربي نفسي بعدي نصحي لعلي يدي أنصاري برأسي لذكري عيني فٱذكروني وأمي عذابي أجري عني ولكني فطرني ضيفي توفيقي شقاقي أرهطي ليحزنني ءاباءي وحزني إخوتي سبيلي عبادي بناتي ستجدني دوني حشرتني بعبادي لأبي أوزعني ليبلوني عندي لعنتي تأمروني ذروني أمري ٱدعوني تحتي أتعدانني ورسلي دعاءي").split(" "));
const named = new Map<string, IdafaSite[]>();
for (const x of IDAFA_SITES) {
  const key = [x.surah, x.kufanVerse, x.stem].join(".");
  named.set(key, [...named.get(key) ?? [], x]);
}
export type IdafaClass = "fath" | "kasr" | "damm" | "article" | "wasl" | "other" | "agreed";

export function possessiveYa(surah: number, verse: number, stem: string, following: string, occurrence = 0) {
  const choices = named.get([surah, verse, stem].join("."));
  // Two ma'i in 9:83 belong to different chapters, and only the first
  // aradani in 39:38 precedes the article.
  const site = choices?.[occurrence];
  const line = site?.poemLines[0] ?? 0;
  const kind: IdafaClass | undefined =
    line === 391 ? "agreed" : line >= 413 ? "other" : line >= 411 ? "wasl" : line >= 407 ? "article" :
    site || qatStems.has(stem) ? (/^[ءأ]ُ/u.test(following) ? "damm" : /^(?:إ|[ءئ]ِ)/u.test(following) ? "kasr" :
      /^[ءأ]/u.test(following) ? "fath" : undefined) : undefined;
  if (!kind) return;
  const general = IDAFA_GENERAL.find(x => x.context === "qat-hamza-" + kind);
  if (!site && !general) return;
  const connected = site ?? { poemLines: general!.poemLines, bazzi: [general!.bazzi], qunbul: [general!.qunbul] };
  return { kind, ...connected, stopped: connected.bazzi[0] === "omitted" ? "omitted" : "sukun" } as const;
}
