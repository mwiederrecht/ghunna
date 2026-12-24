import { greatIdghamCombinations, type Before, type GreatIdghamInput, type LexicalCase, type Vowel } from "./great-idgham.js";
import type { Transmitter } from "./word-readings.js";

/** Finds every place of the great merger (116 to 157) in a passage. The
 * places are an outcome of the rule: no verse is named here. */
export interface MergerWord {
  /** Returned with the site, to find the word again. */
  readonly ref: readonly [surah: number, ayah: number, word: number];
  /** The word as `sounds` writes it, in the reading before any great merger
   * and after the change of the single hamza (rasu, jiti). */
  readonly sounds: string;
  /** The script ends in a letter that is silent in connection, as the alif
   * of ana. It keeps the two letters apart (116). */
  readonly silentEnd?: boolean;
  /** False at a stop or a pause without breath. */
  readonly joinNext: boolean;
}
export interface MergerSite {
  readonly left: MergerWord["ref"];
  readonly right: MergerWord["ref"];
  readonly input: GreatIdghamInput;
  readonly decision: Extract<ReturnType<typeof greatIdghamCombinations>, { kind: "reading" }>;
}

const LETTERS: Record<string, string> = {
  ʾ: "ء", b: "ب", t: "ت", ṯ: "ث", j: "ج", ḥ: "ح", ḫ: "خ", d: "د", ḏ: "ذ", r: "ر", z: "ز", s: "س", š: "ش", ṣ: "ص", ḍ: "ض", ṭ: "ط",
  ẓ: "ظ", ʿ: "ع", ġ: "غ", f: "ف", q: "ق", k: "ك", l: "ل", m: "م", n: "ن", h: "ه", w: "و", y: "ي",
};

/** The words the poem names. Without the prefix of a conjunction. */
const NAMED: readonly (readonly [first: RegExp, second: RegExp, LexicalCase])[] = [
  [/yaḥzunka$/u, /^kufruhū$/u, "yahzunka-kufruhu"],
  [/^yabtaġi$/u, /^ġayra$/u, "deleted-root-letter"], [/^yaku$/u, /^kāḏiban$/u, "deleted-root-letter"], [/^yaḫlu$/u, /^lakum$/u, "deleted-root-letter"],
  [/^y[uū]ʾ?ta$/u, /^saʿatan$/u, "lam-yuta-satan"],
  [/^zuḥziḥa$/u, /^ʿani?$/u, "zuhziha-an"], [/^lmaʿāriji$/u, /^taʿruju$/u, "maarij-taruj"], [/^ʾaḫraja$/u, /^šaṭʾahū$/u, "akhraja-shatahu"],
  [/^lʿarši$/u, /^sabīlan$/u, "arsh-sabilan"], [/^libaʿḍi$/u, /^š(?:aʾ|ā)nihim$/u, "bad-shanihim"], [/^nnufūsu$|^lnnufūsu$/u, /^zuwwijat$/u, "nufus-zuwwijat"],
  [/^lrr[aā]ʾ?su$/u, /^šayban$/u, "ras-shayban"],
  [/^lttawr[āē]ta$/u, /^ṯumma$/u, "after-tawrat-thumma"], [/^lzzakāta$/u, /^ṯumma$/u, "zakat-thumma"], [/^(?:wa|fa)ʾāti$/u, /^ḏā$/u, "ati-dha"],
  [/^walt[aā]ʾ?ti$/u, /^ṭāʾifatun$/u, "tati-taifatun"], [/^j[iī]ʾ?ti$/u, /^šayʾan$/u, "jiti-shayan"], [/^bayyata$/u, /^ṭāʾifatun$/u, "bayyata-taifatun"],
  [/^(?:wa)?lḥarṯi$/u, /^ḏālika$/u, "harth-dhalika"], [/^ḥadīṯu$/u, /^ḍayfi$/u, "hadith-dayf"],
  [/^(?:wa|fa)?ttaḫaḏa$/u, /^sabīlahū$/u, "ittakhadha-sabilahu"], [/^(?:wa|fa)?ttaḫaḏa$/u, /^ṣāḥibatan$/u, "ittakhadha-sahibatan"],
  [/^(?:wa|fa)?qāla$/u, /^r/u, "qala-ra"], [/^(?:wa)?naḥnu$/u, /^l/u, "nahnu-lam"], [/^(?:wa)?yuʿaḏḏibu$/u, /^man$/u, "yuadhdhibu-man-yasha"],
];

/** The ta of the speaker or the one addressed (120, 138), and not the ta of
 * a noun such as al-mawt or al-bayt. It follows a still letter. */
const PERSONAL_TA = /(?:[^aiuāīūēǣ]|ʾūtī|jī)t[aiu]$/u;
const NOUN_IN_TA = /(?:bay|maw|may|sab|ʾuḫ|bin|ṣaw|waq)t[aiu]$/u;

interface End { letter: string; vowel: Vowel; before: Before; doubled: boolean; personalTa: boolean; tanwin: boolean }
function lastLetter(w: string): End | undefined {
  // The length of the pronoun ha is not a letter between the two (118).
  const m = /^(.*?)([^aiuāīūēǣ])(?:([aiu])(n?)|(?<=h)([īū]))$/u.exec(w);
  if (!m) return undefined;
  const [, rest, c, short, n, long] = m as unknown as [string, string, string, string?, string?, string?];
  if (!(c in LETTERS)) return undefined;
  const prev = rest.at(-1) ?? "";
  const before: Before = !prev ? "none" : /[aiueæ]/u.test(prev) ? "moving" : /[āīūēǣ]/u.test(prev) ? "long-vowel"
    : /[aeæ][wy]$/u.test(rest) ? "lin" : "consonant-sukun";
  return { letter: LETTERS[c]!, vowel: (short ?? (long === "ī" ? "i" : "u")) as Vowel, before, doubled: prev === c, tanwin: !!n && !!short && isTanwin(w),
    personalTa: c === "t" && PERSONAL_TA.test(w) && !NOUN_IN_TA.test(w) };
}
/** A final n after a short vowel is tanwin unless the word itself ends in
 * nun, and then the nun is still and cannot merge greatly either. */
const isTanwin = (w: string) => /[aiu]n$/u.test(w);

/** Pass one surah at a time, or put the words of a joined boundary, with the
 * basmala if it is read, into the passage. */
export function* greatIdghamSites(words: readonly MergerWord[], transmitter: Transmitter): Generator<MergerSite> {
  for (const [i, word] of words.entries()) {
    const site = (right: MergerWord, input: Omit<GreatIdghamInput, "transmitter">): MergerSite | undefined => {
      const full = { transmitter, ...input }, decision = greatIdghamCombinations(full);
      return decision.kind === "reading" ? { left: word.ref, right: right.ref, input: full, decision } : undefined;
    };
    const w = word.sounds;
    // In one word: two words with kaf (117), qaf before the kaf of the plural (132 to 134), tallaqakunna (135).
    const inside = /^manāsikakum|^salakakum/u.exec(w) ? { c: (w[0] === "m" ? "manasikakum" : "salakakum") as LexicalCase, m: /(.)k([aiu])ku/u.exec(w)! }
      : /ṭallaqakunna$/u.test(w) ? { c: "tallaqakunna" as LexicalCase, m: /(.)q([aiu])ku/u.exec(w)! }
      : /q[aiu]kum(?:u|ū.*)?$/u.test(w) ? { c: "qaf-kaf-plural-mim" as LexicalCase, m: /(.)q([aiu])kum/u.exec(w)! } : undefined;
    if (inside) {
      const s = site(word, { boundary: "within-word", connected: true, first: LETTERS[w[inside.m.index + 1]!]!, second: "ك", firstVowel: inside.m[2] as Vowel,
        secondVowel: "u", before: /[aiu]/u.test(inside.m[1]!) ? "moving" : /[āīū]/u.test(inside.m[1]!) ? "long-vowel" : "consonant-sukun",
        firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: inside.c });
      if (s) yield s;
    }
    const next = words[i + 1], end = lastLetter(w), start = next && /^(.)([aiuāīūēǣ])/u.exec(next.sounds);
    if (!next || !end || !start || !(start[1]! in LETTERS)) continue;
    const named = NAMED.find(([a, b]) => a.test(w) && b.test(next.sounds));
    const s = site(next, { boundary: "between-words", connected: word.joinNext, adjacentInScript: !word.silentEnd, first: end.letter, second: LETTERS[start[1]!]!,
      firstVowel: end.vowel, secondVowel: ({ ā: "a", ē: "a", ǣ: "a", ī: "i", ū: "u" } as Record<string, Vowel>)[start[2]!] ?? start[2] as Vowel,
      before: end.before, firstHasTanwin: end.tanwin, firstHasShaddah: end.doubled, firstIsPersonalTa: end.personalTa, lexicalCase: named?.[2] ?? "ordinary" });
    if (s) yield s;
  }
}
