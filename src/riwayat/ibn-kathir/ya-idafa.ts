/** Possessive ya, Shatibiyyah 387–419 with al-Wafi. These records describe
 * identified lexical sites, not a way to recognize a possessive ya. Phrases
 * identify occurrences and are not edition-specific word indices. */
export type YaVowel = "fath" | "sukun";
export interface IdafaSite {
  /** The vowel is for connected recitation; an established ya is sakin at a stop. */
  readonly surah: number;
  readonly phrase: string;
  readonly lines: readonly number[];
  readonly bazzi: readonly YaVowel[];
  readonly qunbul: readonly YaVowel[];
}
const site = (surah: number, phrase: string, lines: readonly number[], bazzi: YaVowel, qunbul: YaVowel = bazzi): IdafaSite => ({
  surah, phrase, lines, bazzi: [bazzi], qunbul: [qunbul],
});

/** Apply only to possessive ya sites in the chapter, after checking the
 * exceptions below. Wasl hamza means the underlying following hamza, not an
 * outcome mark in a printed edition. The poem separately names four agreed
 * sakin exceptions before fath hamza, outside its counted 99. */
export const IDAFA_GENERAL = [
  { context: "qat-hamza-fath", lines: [390, 391, 392, 393, 394, 395, 396, 397, 398, 399], bazzi: "fath", qunbul: "fath" },
  { context: "qat-hamza-kasr", lines: [400, 401, 402, 403, 404, 405], bazzi: "sukun", qunbul: "sukun" },
  { context: "qat-hamza-damm", lines: [405, 406], bazzi: "sukun", qunbul: "sukun" },
  { context: "wasl-hamza-with-article", lines: [407, 408, 409, 410], bazzi: "fath", qunbul: "fath" },
] as const;

/** Named exceptions and distinctive readings; long lists of identical
 * grammar are expanded by surah so repeated phrases remain distinguishable. */
export const IDAFA_SITES: readonly IdafaSite[] = [
  site(7, "arini anzur ilayk", [391], "sukun"),
  site(9, "la taftinni ala fil-fitna", [391], "sukun"),
  site(19, "fattabini ahdika", [391], "sukun"),
  site(11, "wa-tarhamni akun", [391], "sukun"),
  site(40, "dharuni aqtul musa", [392], "fath"),
  site(40, "uduni astajib lakum", [392], "fath"),
  site(2, "fadhkuruni adhkurkum", [392], "fath"),
  site(27, "awzini an ashkur", [392], "fath", "sukun"),
  site(46, "awzini an ashkur", [392], "fath", "sukun"),
  site(27, "liyabluwani a-ashkur", [393], "sukun"),
  site(12, "sabili adu ila allah", [393], "sukun"),
  site(12, "qala ahaduhuma inni arani", [394], "sukun"),
  site(12, "qala al-akharu inni arani", [394], "sukun"),
  site(12, "hatta yadhana li abi", [394], "sukun"),
  site(11, "fi dayfi alaysa", [394], "sukun"),
  site(20, "yassir li amri", [394], "sukun"),
  site(18, "min duni awliya", [394], "sukun"),
  site(3, "rabb ij-al li aya", [395], "sukun"),
  site(19, "rabb ij-al li aya", [395], "sukun"),
  site(11, "walakinni arakum", [395, 396], "fath", "sukun"),
  site(46, "walakinni arakum", [395, 396], "fath", "sukun"),
  site(43, "min tahti afala", [396], "fath", "sukun"),
  site(11, "inni arakum bi-khayr", [396], "fath", "sukun"),
  site(11, "fatarani afala", [396], "fath", "sukun"),
  site(12, "layahzununi an tadhhabu", [397], "fath"),
  site(46, "ataidanini an ukhraja", [397], "fath"),
  site(20, "hashartani ama", [397], "fath"),
  site(39, "tamurunni abudu", [397], "fath"),
  site(11, "arahti aazzu alaykum", [398], "fath"),
  site(40, "ya qawmi ma li adukum", [398], "fath"),
  ...[12, 20, 28, 23, 28, 40].map((surah, index) => site(surah, ["laalli arjiu", "laalli atikum", "laalli atikum", "laalli amalu salihan", "laalli attaliu", "laalli ablughu al-asbab"][index]!, [398], "fath")),
  site(9, "maiya abadan", [398, 399], "fath"),
  site(67, "maiya aw rahimana", [398, 399], "fath"),
  site(28, "ala ilmin indi a-walam", [399], "sukun", "fath"),
  site(71, "duai illa firara", [403], "fath"),
  site(12, "millata abai ibrahima", [403], "fath"),
  ...[39, 2, 2, 7, 7, 14, 19, 21, 21, 29, 34, 38, 39, 67].map((surah, i) => site(surah, ["ya ibadi al-ladhina asrafu", "ahdi al-zalimin", "rabbi alladhi yuhyi", "ayati al-ladhina", "rabbi al-fawahish", "ibadi al-ladhina amanu", "atani al-kitaba", "ibadi al-salihun", "massaniya al-durr", "ya ibadi al-ladhina amanu", "ibadi al-shakur", "massaniya al-shaytan", "aradaniya allahu", "ahlakaniya allahu"][i]!, [407, 408, 409, 410], "fath")),
  site(20, "akhi ushudd bihi azri", [411], "fath"),
  site(7, "inni istafaituka", [411], "fath"),
  site(25, "ya laytani ittakhadhtu", [411], "sukun"),
  site(20, "li-nafsi idhhab", [412], "fath"),
  site(20, "fi dhikri idhhaba", [412], "fath"),
  site(25, "qawmi ittakhadhu", [412], "fath", "sukun"),
  site(61, "min badi ismuhu ahmad", [412], "fath"),
  site(6, "wa-mahyaya", [413], "fath"),
  site(3, "aslamtu wajhiya lillah", [414], "sukun"),
  site(6, "wajjahtu wajhiya lilladhi", [414], "sukun"),
  site(71, "bayti muminan", [414], "sukun"),
  site(2, "bayti lil-taifin wal-akifin", [414], "sukun"),
  site(22, "bayti lil-taifin wal-qaimin", [414], "sukun"),
  site(41, "ayna shurakai qalu adhannak", [415], "fath"),
  site(19, "al-mawaliya min warai", [415], "fath"),
  { surah: 109, phrase: "wa-liya din", lines: [415], bazzi: ["fath", "sukun"], qunbul: ["sukun"] },
  site(6, "wa-mamati lillah", [416], "sukun"),
  site(29, "inna ardi wasia", [416], "sukun"),
  site(6, "wa-anna hadha sirati", [416], "sukun"),
  site(27, "ma li la ara al-hudhud", [416], "fath"),
  site(38, "wa-li najatun wahida", [417], "sukun"),
  site(14, "wa-ma kana li alaykum", [417], "sukun"),
  site(38, "ma kana li min ilm", [417], "sukun"),
  ...[7, 9, 18, 18, 18, 21, 26, 28].map((surah, i) => site(surah, ["fa-arsil maiya bani israil", "lan tuqatilu maiya aduwwan", "maiya sabran first", "maiya sabran second", "maiya sabran third", "dhikru man maiya", "inna maiya rabbi", "fa-arsilhu maiya rida"][i]!, [417], "sukun")),
  site(26, "wa-najjini wa-man maiya min al-muminin", [417], "sukun"),
  site(44, "wa-in lam tuminu li fat-ifazilun", [418], "sukun"),
  site(2, "wal-yuminu bi", [418], "sukun"),
  site(20, "wa-li fiha maaribu", [419], "sukun"),
  { surah: 36, phrase: "wa-ma liya la abudu", lines: [419], bazzi: ["fath"], qunbul: ["fath"] },
] as const;
