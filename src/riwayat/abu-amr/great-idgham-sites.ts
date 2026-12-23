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
  { id: "huwa-before-waw", surahs: [], lines: [129, 130], first: "و", second: "و", lexicalCase: "ordinary", duri: ["izhar"], susi: ["idgham"] },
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
