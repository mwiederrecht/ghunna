import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, HEH, MEEM, SMALL_WAW, SMALL_YEH, WAW, WAW_HAMZA, YEH, YEH_HAMZA } from "../../chars.js";
import { tokenize, type Letter, type Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/* Two ways of writing a word meet here: the lexical form, whose letters and
 * vowels are the reading, and the printed word, which lends each sound its
 * place in the text. The print's own vowels and signs are not consulted. */

const parsed = new Map<string, readonly Letter[]>();
/** The letters of a lexical form (lexical.ts). */
export function formLetters(form: string): readonly Letter[] {
  let letters = parsed.get(form);
  if (!letters) {
    letters = tokenize(form, { profile: "kfgqpc" }).words[0]!.letters;
    // The yāʾ below a dagger alif is its seat, written with or without dots.
    letters = letters.map((letter, i, all) => letter.base === YEH && !letter.vowel && !letter.shadda && all[i + 1]?.base === DAGGER_ALIF ? { ...letter, base: ALEF_MAKSURA } : letter);
    parsed.set(form, letters);
  }
  return letters;
}

const VOWEL = { fatha: "\u064e", damma: "\u064f", kasra: "\u0650" }, TANWIN = { fath: "\u064b", damm: "\u064c", kasr: "\u064d" };
/** The lexical spelling of an aligned word, for the general rulings. */
export const spelled = (word: Word): string => word.letters.map((letter) => String.fromCodePoint(letter.base) + (letter.vowel ? VOWEL[letter.vowel] : "") +
  (letter.tanwin ? TANWIN[letter.tanwin] : "") + (letter.shadda ? "\u0651" : "")).join("");

const CLASSES = [new Set([...HAMZA_FAMILY, ALEF, HAMZAT_WASL]), new Set([ALEF, DAGGER_ALIF, HAMZAT_WASL, ALEF_MAKSURA]),
  new Set([YEH, ALEF_MAKSURA, SMALL_YEH, YEH_HAMZA]), new Set([WAW, SMALL_WAW, WAW_HAMZA])];
const distance = (letter: Pick<Letter, "base">, printed: ReadingPosition) => letter.base === printed.base ? 0 :
  HAMZA_FAMILY.has(letter.base) && HAMZA_FAMILY.has(printed.base) ? 0.2 : CLASSES.some((same) => same.has(letter.base) && same.has(printed.base)) ? 0.4 : 1.9;

/** Pair the letters in order at the least distance. A pair is an index into
 * each list, or undefined where one side has no such letter. */
function pairs(letters: readonly Letter[], printed: readonly ReadingPosition[]): [number | undefined, number | undefined][] {
  const n = letters.length, m = printed.length, cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i + j));
  const match = (i: number, j: number) => cost[i]![j]! + distance(letters[i]!, printed[j]!);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) cost[i]![j] = Math.min(match(i - 1, j - 1), cost[i - 1]![j]! + 1, cost[i]![j - 1]! + 1);
  const out: [number | undefined, number | undefined][] = [];
  for (let i = n, j = m; i || j;) {
    if (i && j && cost[i]![j] === match(i - 1, j - 1)) out.push([--i, --j]);
    else if (i && cost[i]![j] === cost[i - 1]![j]! + 1) out.push([--i, undefined]);
    else out.push([undefined, --j]);
  }
  return out.reverse();
}

const small = (base: number | undefined) => base === SMALL_WAW || base === SMALL_YEH;
/** The written link of a hāʾ or a plural mīm, which its own rule decides. */
export const linkLetter = (letters: readonly { readonly base: number }[]) => letters.length > 2 && small(letters.at(-1)!.base) && [HEH, MEEM].includes(letters.at(-2)!.base);

/** Give the letters of a reading their places in the printed word. A sound
 * with no letter of its own (a softened hamzah that is not written) shares
 * the place of the letter before it. */
export function place(letters: readonly Letter[], printed: readonly ReadingPosition[]): ReadingPosition[] {
  const link = linkLetter(printed) ? printed.at(-1) : undefined;
  const sounds = linkLetter(letters) ? letters.slice(0, -1) : letters, written = link ? printed.slice(0, -1) : printed;
  const paired = pairs(sounds, written), out: ReadingPosition[] = [], word = printed[0]!.word;
  let range = written[paired.find(([, j]) => j !== undefined)?.[1] ?? 0]!.range;
  for (const [i, j] of paired) {
    const own = j === undefined ? undefined : written[j]!;
    if (own) range = own.range;
    const at = { word, letter: out.length, range };
    if (i !== undefined) {
      const { base, vowel, tanwin, shadda, sukun } = sounds[i]!;
      // Inside a word the small letter is an ordinary long vowel, no link.
      const letter = i < sounds.length - 1 ? base === SMALL_WAW ? WAW : base === SMALL_YEH ? YEH : base : base;
      out.push({ ...at, base: letter, vowel, tanwin, shadda: i > 0 && shadda, sukun, silent: null });
    } else if (own) {
      // A small letter is a long vowel that the lexical form leaves out. Any
      // other letter without a sound in the reading is a silent carrier.
      const long = own.base === SMALL_WAW && out.at(-1)?.vowel === "damma" || own.base === SMALL_YEH && out.at(-1)?.vowel === "kasra";
      out.push({ ...at, base: !long || j === written.length - 1 ? own.base : own.base === SMALL_WAW ? WAW : YEH, vowel: null, tanwin: null, shadda: false, sukun: false, silent: long ? null : "always" });
    }
  }
  if (link) out.push({ ...link, letter: out.length, vowel: null, tanwin: null, shadda: false, sukun: false, silent: link.base === SMALL_WAW && out.at(-1)?.base === MEEM ? "link" : null });
  return out;
}
