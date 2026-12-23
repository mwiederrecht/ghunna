/** Reference-only source inventory. These are the only two within-word
 * identical-letter cases in al-Wāfī on al-Shāṭibiyyah 117. This is not the
 * full great-idghām corpus inventory. */
export interface WithinWordIdenticalSite {
  id: "manasikakum" | "salakakum";
  line: 117;
  reference: { duri: readonly [number, number]; susi: readonly [number, number]; hafs: readonly [number, number] };
  /** Zero-based word number within each referenced verse. */
  wordIndex: { duri: number; susi: number; hafs: number };
  first: "ك";
  second: "ك";
  kafOccurrence: 1;
  reading: { duri: "izhar"; susi: "idgham" };
}
export const WITHIN_WORD_IDENTICAL_SITES: readonly WithinWordIdenticalSite[] = [
  { id: "manasikakum", line: 117, reference: { duri: [2, 198], susi: [2, 198], hafs: [2, 200] }, wordIndex: { duri: 2, susi: 2, hafs: 2 }, first: "ك", second: "ك", kafOccurrence: 1, reading: { duri: "izhar", susi: "idgham" } },
  { id: "salakakum", line: 117, reference: { duri: [74, 42], susi: [74, 42], hafs: [74, 42] }, wordIndex: { duri: 1, susi: 1, hafs: 1 }, first: "ك", second: "ك", kafOccurrence: 1, reading: { duri: "izhar", susi: "idgham" } },
];

/** Al-Wāfī on 602 explicitly assigns this moving-tāʾ merger to all of
 * Abū ʿAmr, including al-Dūrī. Al-Ḥafṣ reads the two letters distinctly. */
export const BAYYATA_TAIFATUN = {
  lines: [602], reference: { duri: [4, 80], susi: [4, 80], hafs: [4, 81] },
  first: "ت", second: "ط", duri: ["idgham"], susi: ["idgham"], hafs: ["izhar"],
} as const;

/** Named cross-word cases on 122–130. These are source identities and
 * surah scopes, not yet a complete edition-specific occurrence inventory. */
export const NAMED_IDENTICAL_CASES = [
  { id: "yahzunka-kufruhu", surahs: [31], lines: [122], first: "ك", second: "ك", lexicalCase: "yahzunka-kufruhu", duri: ["izhar"], susi: ["izhar"] },
  { id: "yabtaghi-ghayra", surahs: [3], lines: [123, 124], first: "غ", second: "غ", lexicalCase: "deleted-root-letter", duri: ["izhar"], susi: ["idgham", "izhar"] },
  { id: "yaku-kadhiban", surahs: [40], lines: [123, 124], first: "ك", second: "ك", lexicalCase: "deleted-root-letter", duri: ["izhar"], susi: ["idgham", "izhar"] },
  { id: "yakhlu-lakum", surahs: [12], lines: [123, 124], first: "ل", second: "ل", lexicalCase: "deleted-root-letter", duri: ["izhar"], susi: ["idgham", "izhar"] },
  { id: "ya-qawmi-mali", surahs: [40], lines: [125], first: "م", second: "م", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
  { id: "ya-qawmi-man", surahs: [11], lines: [125], first: "م", second: "م", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
  { id: "al-lut", surahs: [15, 27, 54], lines: [126, 127], first: "ل", second: "ل", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
  { id: "huwa-moving-ha-before-waw", surahs: [], lines: [129, 130], first: "و", second: "و", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
  { id: "huwa-sakin-ha-before-waw", surahs: [6, 16, 42], lines: [129, 130], first: "و", second: "و", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
] as const;

/** Source-limited near-letter cases for which al-Wāfī explicitly gives a
 * unique occurrence or the two occurrences of ittakhadha sabilahu. The list
 * is not an inventory of the unrestricted near-letter rules. */
export interface IsolatedNearSite {
  id: string;
  line: number;
  lexicalCase: "zuhziha-an" | "maarij-taruj" | "akhraja-shatahu" | "arsh-sabilan" | "bad-shanihim" | "nufus-zuwwijat" | "ras-shayban" | "harth-dhalika" | "hadith-dayf" | "ittakhadha-sabilahu" | "ittakhadha-sahibatan";
  first: string;
  second: string;
  firstVowel: "a" | "i" | "u";
  secondVowel: "a" | "i" | "u";
  before: "moving" | "consonant-sukun" | "long-vowel";
  readings: readonly ("idgham" | "izhar")[];
  /** Each tuple is [surah, ayah, zero-based word index]. */
  reference: { duri: readonly [readonly [number, number, number], readonly [number, number, number]];
    susi: readonly [readonly [number, number, number], readonly [number, number, number]];
    hafs: readonly [readonly [number, number, number], readonly [number, number, number]] };
}
type RefPair = readonly [readonly [number, number, number], readonly [number, number, number]];

export interface NamedIdenticalSite {
  id: string;
  lines: readonly number[];
  first: string;
  second: string;
  firstVowel: "a" | "i" | "u";
  secondVowel: "a" | "i" | "u";
  before: "moving" | "consonant-sukun" | "long-vowel";
  lexicalCase: "ordinary" | "deleted-root-letter" | "yahzunka-kufruhu";
  readings: readonly ("idgham" | "izhar")[];
  reference: { duri: RefPair; susi: RefPair; hafs: RefPair };
}
const identical = (id: string, lines: readonly number[], letter: string, firstVowel: NamedIdenticalSite["firstVowel"], secondVowel: NamedIdenticalSite["secondVowel"],
  before: NamedIdenticalSite["before"], lexicalCase: NamedIdenticalSite["lexicalCase"], duri: RefPair, hafs: RefPair): NamedIdenticalSite => ({
    id, lines, first: letter, second: letter, firstVowel, secondVowel, before, lexicalCase,
    readings: lexicalCase === "yahzunka-kufruhu" ? ["izhar"] : lexicalCase === "deleted-root-letter" ? ["idgham", "izhar"] : ["idgham"],
    reference: { duri, susi: duri, hafs },
  });
/** Edition-specific positions for the named cases on 122–130, excluding
 * moving-hāʾ huwa, which is an unrestricted family. */
export const NAMED_IDENTICAL_SITES: readonly NamedIdenticalSite[] = [
  identical("yahzunka-kufruhu", [122], "ك", "a", "u", "consonant-sukun", "yahzunka-kufruhu", [[31,22,3],[31,22,4]], [[31,23,3],[31,23,4]]),
  identical("yabtaghi-ghayra", [123,124], "غ", "i", "a", "moving", "deleted-root-letter", [[3,84,1],[3,84,2]], [[3,85,1],[3,85,2]]),
  identical("yaku-kadhiban", [123,124], "ك", "u", "a", "moving", "deleted-root-letter", [[40,28,20],[40,28,21]], [[40,28,20],[40,28,21]]),
  identical("yakhlu-lakum", [123,124], "ل", "u", "a", "consonant-sukun", "deleted-root-letter", [[12,9,5],[12,9,6]], [[12,9,5],[12,9,6]]),
  identical("ya-qawmi-mali", [125], "م", "i", "a", "consonant-sukun", "ordinary", [[40,41,0],[40,41,1]], [[40,41,0],[40,41,1]]),
  identical("ya-qawmi-man", [125], "م", "i", "a", "consonant-sukun", "ordinary", [[11,30,0],[11,30,1]], [[11,30,0],[11,30,1]]),
  identical("al-lut-hijr-first", [126,127], "ل", "a", "u", "long-vowel", "ordinary", [[15,59,1],[15,59,2]], [[15,59,1],[15,59,2]]),
  identical("al-lut-hijr-second", [126,127], "ل", "a", "u", "long-vowel", "ordinary", [[15,61,2],[15,61,3]], [[15,61,2],[15,61,3]]),
  identical("al-lut-naml", [126,127], "ل", "a", "u", "long-vowel", "ordinary", [[27,58,8],[27,58,9]], [[27,56,8],[27,56,9]]),
  identical("al-lut-qamar", [126,127], "ل", "a", "u", "long-vowel", "ordinary", [[54,34,5],[54,34,6]], [[54,34,5],[54,34,6]]),
  identical("huwa-sakin-ha-anam", [129,130], "و", "a", "a", "consonant-sukun", "ordinary", [[6,128,5],[6,128,6]], [[6,127,5],[6,127,6]]),
  identical("huwa-sakin-ha-nahl", [129,130], "و", "a", "a", "consonant-sukun", "ordinary", [[16,63,11],[16,63,12]], [[16,63,11],[16,63,12]]),
  identical("huwa-sakin-ha-shura", [129,130], "و", "a", "a", "consonant-sukun", "ordinary", [[42,20,5],[42,20,6]], [[42,22,5],[42,22,6]]),
];

const near = (id: string, line: number, lexicalCase: IsolatedNearSite["lexicalCase"], first: string, second: string,
  firstVowel: IsolatedNearSite["firstVowel"], secondVowel: IsolatedNearSite["secondVowel"], before: IsolatedNearSite["before"],
  duri: RefPair, hafs: RefPair, optional = false): IsolatedNearSite => ({
    id, line, lexicalCase, first, second, firstVowel, secondVowel, before,
    readings: optional ? ["idgham", "izhar"] : ["idgham"], reference: { duri, susi: duri, hafs },
  });
export const ISOLATED_NEAR_SITES: readonly IsolatedNearSite[] = [
  near("zuhziha-an", 139, "zuhziha-an", "ح", "ع", "a", "a", "moving", [[3,185,10],[3,185,11]], [[3,185,10],[3,185,11]]),
  near("maarij-taruj", 141, "maarij-taruj", "ج", "ت", "i", "a", "moving", [[70,3,3],[70,4,0]], [[70,3,3],[70,4,0]]),
  near("akhraja-shatahu", 141, "akhraja-shatahu", "ج", "ش", "a", "a", "moving", [[48,29,32],[48,29,33]], [[48,29,32],[48,29,33]]),
  near("arsh-sabilan", 142, "arsh-sabilan", "ش", "س", "i", "a", "consonant-sukun", [[17,42,11],[17,42,12]], [[17,42,11],[17,42,12]]),
  near("bad-shanihim", 142, "bad-shanihim", "ض", "ش", "i", "a", "consonant-sukun", [[24,60,26],[24,60,27]], [[24,62,26],[24,62,27]]),
  near("nufus-zuwwijat", 143, "nufus-zuwwijat", "س", "ز", "u", "u", "long-vowel", [[81,7,1],[81,7,2]], [[81,7,1],[81,7,2]]),
  near("ras-shayban", 143, "ras-shayban", "س", "ش", "u", "a", "long-vowel", [[19,3,7],[19,3,8]], [[19,4,7],[19,4,8]], true),
  near("harth-dhalika", 149, "harth-dhalika", "ث", "ذ", "i", "a", "consonant-sukun", [[3,14,15],[3,14,16]], [[3,14,15],[3,14,16]]),
  near("hadith-dayf", 149, "hadith-dayf", "ث", "ض", "i", "a", "long-vowel", [[51,24,2],[51,24,3]], [[51,24,2],[51,24,3]]),
  near("ittakhadha-sabilahu-first", 149, "ittakhadha-sabilahu", "ذ", "س", "a", "a", "moving", [[18,60,6],[18,60,7]], [[18,61,6],[18,61,7]]),
  near("ittakhadha-sabilahu-second", 149, "ittakhadha-sabilahu", "ذ", "س", "a", "a", "moving", [[18,62,15],[18,62,16]], [[18,63,15],[18,63,16]]),
  near("ittakhadha-sahibatan", 149, "ittakhadha-sahibatan", "ذ", "ص", "a", "a", "moving", [[72,3,5],[72,3,6]], [[72,3,5],[72,3,6]]),
];

/** Al-Wāfī on 153 states exactly five moving-bāʾ cases: one in Āl
 * ʿImrān, two in al-Māʾidah, one each in al-ʿAnkabūt and al-Fatḥ.
 * Al-Baqara is a separate small-idghām case for Abū ʿAmr. The actual
 * edition-specific word references are established by the independent
 * corpus audit, rather than inferred from the printed merger. */
export const YUADHDHIBU_MAN_YASHA_SCOPES = [
  { surah: 3, count: 1 }, { surah: 5, count: 2 },
  { surah: 29, count: 1 }, { surah: 48, count: 1 },
] as const;
/** Edition-specific first-word references, in the source's surah order.
 * The following word is the next zero-based index in the same verse. */
export const YUADHDHIBU_MAN_YASHA_SITES = [
  { duri: [3,129,10], susi: [3,129,10], hafs: [3,129,10] },
  { duri: [5,20,19], susi: [5,20,19], hafs: [5,18,19] },
  { duri: [5,42,8], susi: [5,42,8], hafs: [5,40,8] },
  { duri: [29,20,0], susi: [29,20,0], hafs: [29,21,0] },
  { duri: [48,14,7], susi: [48,14,7], hafs: [48,14,7] },
] as const;

/** The six source-named two-way tāʾ–near-letter occurrences on 146–148.
 * These surah scopes and counts do not yet give edition-specific positions. */
export const OPTIONAL_TA_NEAR_SCOPES = [
  { lexicalCase: "after-tawrat-thumma", surah: 62, count: 1, first: "ت", second: "ث", vowel: "a" },
  { lexicalCase: "zakat-thumma", surah: 2, count: 1, first: "ت", second: "ث", vowel: "a" },
  { lexicalCase: "ati-dha", surah: 17, count: 1, first: "ت", second: "ذ", vowel: "i" },
  { lexicalCase: "ati-dha", surah: 30, count: 1, first: "ت", second: "ذ", vowel: "i" },
  { lexicalCase: "tati-taifatun", surah: 4, count: 1, first: "ت", second: "ط", vowel: "i" },
  { lexicalCase: "jiti-shayan", surah: 19, count: 1, first: "ت", second: "ش", vowel: "i" },
] as const;
