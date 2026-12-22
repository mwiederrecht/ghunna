import type { Annotation } from "../../annotation.js";
import { AIN, ALEF, ALEF_HAMZA_ABOVE, FEH, HAH, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse, Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

export const OPENINGS: Readonly<Record<number, string>> = {
  2: "الم", 3: "الم", 7: "المص", 10: "الر", 11: "الر", 12: "الر", 13: "المر", 14: "الر", 15: "الر",
  19: "كهيعص", 20: "طه", 26: "طسم", 27: "طس", 28: "طسم", 29: "الم", 30: "الم", 31: "الم", 32: "الم",
  36: "يس", 38: "ص", 40: "حم", 41: "حم", 42: "حم عسق", 43: "حم", 44: "حم", 45: "حم", 46: "حم", 50: "ق", 68: "ن",
};

const NAMES: ReadonlyMap<number, { length: "none" | "two" | "six" | "ayn"; final: number | null }> = new Map([
  [ALEF, { length: "none", final: FEH }], [LAM, { length: "six", final: MEEM }], [MEEM, { length: "six", final: MEEM }],
  [SAD, { length: "six", final: 0x062f }], [REH, { length: "two", final: null }], [KAF, { length: "six", final: FEH }],
  [HEH, { length: "two", final: null }], [YEH, { length: "two", final: null }], [AIN, { length: "ayn", final: NOON }],
  [TAH, { length: "two", final: null }], [SEEN, { length: "six", final: NOON }], [HAH, { length: "two", final: null }],
  [QAF, { length: "six", final: FEH }], [NOON, { length: "six", final: NOON }],
]);

/** Match the written opening against the supplied reference before applying
 * ordinary word rules: these characters name letters when recited. */
export function openingWords(verse: TokenizedVerse, opts: AnnotateOptions): Word[] {
  const ref = opts.verseRef;
  if (!ref || ref.ayah !== 1 || !OPENINGS[ref.surah]) return [];
  const expected = OPENINGS[ref.surah]!.split(" ");
  const words: Word[] = [];
  for (let i = 0; i < expected.length; i++) {
    const word = verse.words[i];
    if (!word) return [];
    const actual = word.letters.map((l) => String.fromCodePoint(l.base === ALEF_HAMZA_ABOVE ? ALEF : l.base)).join("");
    if (actual !== expected[i]) return [];
    words.push(word);
  }
  return words;
}

export function fawatihMadd(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const ref = opts.verseRef;
  const words = openingWords(verse, opts);
  if (!ref || words.length === 0) return [];
  const aynCounts = opts.riwayah?.fawatihAyn ?? 6;
  if (aynCounts !== 4 && aynCounts !== 6) throw new RangeError("fawatihAyn must be 4 or 6");
  const mimNaql = opts.riwayah?.openingMimNaql ?? 6;
  if (mimNaql !== 2 && mimNaql !== 6) throw new RangeError("openingMimNaql must be 2 or 6");
  const result: Annotation[] = [];
  const chars = [...verse.text];
  for (const word of words) for (let i = 0; i < word.letters.length; i++) {
    const letter = word.letters[i]!;
    const base = letter.base === ALEF_HAMZA_ABOVE ? ALEF : letter.base;
    const info = NAMES.get(base);
    if (!info || info.length === "none") continue;
    const next = word.letters[i + 1];
    let merged = !!next && info.final !== null && (info.final === next.base || (info.final === NOON && next.base === MEEM));
    // In yā sīn and nūn the consonant of the name meets wāw in the next word.
    if (!next && info.final === NOON && (ref.surah === 36 || ref.surah === 68) &&
        verse.words[word.index + 1]?.letters[0]?.base === WAW && opts.stopAt !== word.index) {
      merged = ref.surah === 36 || (opts.riwayah?.noonQalam ?? "idgham") === "idgham";
    }
    const nextWord = verse.words[word.index+1];
    const naqlOpening = ref.surah===29 && base===MEEM && !next && !!nextWord && tanwinSkeleton(nextWord)==="احسب" && opts.stopAt!==word.index;
    const rule = info.length === "two" || naqlOpening && mimNaql===2 ? "madd-tabii" : merged ? "madd-lazim-harfi-muthaqqal" : "madd-lazim-harfi-mukhaffaf";
    const meta = RULE_META[rule];
    const count = naqlOpening ? mimNaql : info.length === "two" ? 2 : info.length === "ayn" ? aynCounts : 6;
    const trigger = chars.slice(letter.start, letter.end).join("");
    result.push({ rule, name: meta.name, range: [letter.start, letter.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: naqlOpening ? "before aḥasiba, the final mīm receives naql; its letter-name may retain six counts or shorten to two" : info.length === "ayn" ? "the letter-name ʿayn has the two transmitted līn lengths" :
        info.length === "two" ? "this opening letter's name is a two-count madd" : "this opening letter's name has fixed-sukūn madd of six counts",
      citation: { text: "shatibiyyah", lines: naqlOpening ? [176, 226] : info.length === "two" ? [178] : [176, 177] },
      waqfDependent: naqlOpening, confidence: info.length === "ayn" ? "flagged" : "certain", counts: count,
      ...(naqlOpening ? { wajh: { selected: `${count} ḥarakāt`, options: ["6 ḥarakāt", "2 ḥarakāt"] } } :
        info.length === "ayn" ? { wajh: { selected: `${count} ḥarakāt`, options: ["6 ḥarakāt", "4 ḥarakāt"] } } : {}) });
    if(naqlOpening && nextWord){
      const first=nextWord.letters[0]!;
      const name={arabic:"نقل حركة الهمزة",transliteration:"naql ḥarakat al-hamzah",english:"transfer of hamzah vowel"};
      result.push({rule:"naql",name,range:[letter.start,first.end],
        trigger:{letters:chars.slice(letter.start,first.end).join(""),description:name.english},
        derivation:"the initial hamzah's fatḥah transfers to the final mīm of the opening letter-name in connected recitation",
        citation:{text:"shatibiyyah",lines:[226]},waqfDependent:true,confidence:"certain"});
      const silent=RULE_META.silent;
      result.push({rule:"silent",name:silent.name,range:[first.start,first.end],
        trigger:{letters:chars.slice(first.start,first.end).join(""),description:silent.name.english},
        derivation:"the initial hamzah is omitted after naql to the final mīm of the preceding letter-name",
        citation:{text:"shatibiyyah",lines:[226]},waqfDependent:true,confidence:"certain"});
    }
    const major = ref.surah === 20 && base === HEH;
    const partial = (ref.surah === 19 && (base === HEH || base === YEH)) ||
      (ref.surah >= 10 && ref.surah <= 15 && base === REH) ||
      (ref.surah >= 40 && ref.surah <= 46 && base === HAH);
    if (major || partial) {
      const inclinationName = major ? { arabic: "الإمالة الكبرى", transliteration: "imālah kubrā", english: "full inclination" } :
        { arabic: "التقليل", transliteration: "taqlīl", english: "partial inclination" };
      result.push({ rule: major ? "imala-kubra" : "taqlil", name: inclinationName, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: inclinationName.english },
        derivation: major ? "Warsh reads the alif in the name of hāʾ in Ṭā-Hā with full inclination" :
          "Warsh reads the alif in this opening letter's name with partial inclination",
        citation: { text: "shatibiyyah", lines: major ? [739] : [738, 741] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: major ? "imala-kubra" : "taqlil", options: [major ? "imala-kubra" : "taqlil"] } });
    }
  }
  return result;
}
