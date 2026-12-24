import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAD, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, HEH, SAD, SEEN, SMALL_WAW, SMALL_YEH, WAW, WAW_HAMZA, YEH, YEH_HAMZA, ZAH } from "../../chars.js";
import type { Tanwin, Vowel, Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { HAFS_READING_EXCEPTIONS } from "../common/reading-exceptions.js";
import { hafsSilentCarrier } from "../common/hafs-silence.js";
import { sounds } from "./sounds.js";

/** Between the letters of the script and the transcription of `sounds`. */
type Letter = { readonly base: number; readonly vowel: Vowel | null; readonly tanwin: Tanwin | null; readonly shadda: boolean; readonly sukun?: boolean; readonly silent?: unknown };
const SHORT: Record<string, Vowel> = { a: "fatha", i: "kasra", u: "damma" };
const LONG: Record<string, "a" | "i" | "u"> = { ā: "a", ī: "i", ū: "u" };
const MARK: Record<Vowel | Tanwin, string> = { fatha: "\u064e", damma: "\u064f", kasra: "\u0650", fath: "\u064b", damm: "\u064c", kasr: "\u064d" };

/** The sounds of a word given by its letters and vowels. */
export function letterSounds(letters: readonly Letter[]): string {
  const text = letters.map((l, i) => String.fromCodePoint(l.base === SMALL_YEH && (l.vowel || l.shadda) ? YEH : l.base) + (l.shadda ? "\u0651" : "") + (l.vowel ? MARK[l.vowel] : "") + (l.tanwin ? MARK[l.tanwin] : "") +
    // A still consonant keeps its sign, so that it is not taken for a carrier.
    (!l.vowel && !l.tanwin && !l.shadda && (l.sukun || diphthong(letters, i)) ? "\u06e1" : l.silent ? "\u0652" : "")).join("");
  return sounds(text);
}

/** The still waw or ya of aw and lay, also where its sign is left out because
 * it merges (aw wazanuhum). Final ى after a fatha is an alif. */
const diphthong = (letters: readonly Letter[], i: number) => {
  const l = letters[i]!, before = letters[i - 1], next = letters[i + 1]?.base;
  return (l.base === WAW || l.base === YEH) && !l.silent && before?.vowel === "fatha" && next !== DAGGER_ALIF;
};

const consonants = new Map<number, string>();
const consonant = (base: number): string => {
  let c = consonants.get(base);
  if (c === undefined) consonants.set(base, c = base === DAGGER_ALIF || base === ALEF || base === HAMZAT_WASL || base === SMALL_WAW || base === SMALL_YEH ? "" :
    HAMZA_FAMILY.has(base) ? "ʾ" : base === ALEF_MAKSURA ? "y" : sounds(String.fromCodePoint(base) + "\u064e")[0]!);
  return c;
};
const hamzaOn = (base: number) => [WAW, SMALL_WAW].includes(base) ? WAW_HAMZA : [YEH, ALEF_MAKSURA, SMALL_YEH].includes(base) ? YEH_HAMZA : ALEF_HAMZA_ABOVE;
const CARRIERS = { a: [ALEF, DAGGER_ALIF, ALEF_MAKSURA], i: [YEH, ALEF_MAKSURA, SMALL_YEH], u: [WAW, SMALL_WAW] } as const;
const CARRIER = { a: ALEF, i: YEH, u: WAW } as const;

export interface FittedLetter extends ReadingPosition {
  /** Where this letter's consonant stands in the transcription. */
  readonly sound?: number;
  readonly shortened?: boolean;
}
interface Way { readonly cost: number; readonly letters: readonly FittedLetter[] }

/** Write a sounded word on the printed letters of the word. Only the bare
 * letters of the print are used. Its vowels, dots and zeros are not, so the
 * reading never comes from a printed sign. Undefined if the letters cannot
 * carry the word. `shortened` gives the vowel of each `ə` in turn, `wasl`
 * says that the word has a connecting alif. */
export function writeOn(letters: readonly ReadingPosition[], word: string, { shortened = [], wasl = /^[^aiuāīū]{2}/u.test(word) }: { readonly shortened?: readonly Vowel[]; readonly wasl?: boolean } = {}): readonly FittedLetter[] | undefined {
  const memo = new Map<string, Way | null>();
  const best = (ways: readonly (Way | null)[]) => ways.reduce<Way | null>((a, b) => !b || a && a.cost <= b.cost ? a : b, null);
  const step = (cost: number, letter: FittedLetter, rest: Way | null): Way | null => rest && { cost: cost + rest.cost, letters: [letter, ...rest.letters] };
  const c0 = word[0];
  const go = (i: number, j: number, pending: "a" | "i" | "u" | "", tanwin: boolean): Way | null => {
    const key = `${i}:${j}:${pending}:${tanwin}`, known = memo.get(key);
    if (known !== undefined) return known;
    const p = letters[i], way = ((): Way | null => {
      const blank = p && { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null };
      if (pending) {
        // No letter for the long vowel: it is heard without one.
        const owner = letters[i - 1]!;
        const unwritten = step(3, { ...owner, base: CARRIER[pending], vowel: null, tanwin: null, shadda: false, sukun: false, silent: null }, go(i, j, "", false));
        if (!p || !blank) return unwritten;
        const last = i === letters.length - 1, next = letters[i + 1]?.base;
        // The seat of a hamza whose vowel went to the letter before: al-luula.
        if (p.base === ALEF && pending === "u") return best([step(1, { ...blank, silent: "always" }, go(i + 1, j, pending, false)), unwritten]);
        const seat = next === DAGGER_ALIF && [WAW, YEH, ALEF_MAKSURA, ALEF].includes(p.base) && pending === "a";
        const final = pending === "a" && p.base === YEH && last; // ى with its dots, as in tara before a still letter
        const carries = (final || (CARRIERS[pending] as readonly number[]).includes(p.base)) && !(p.base === ALEF_MAKSURA && pending === "a" && !last && !seat);
        return best([seat ? step(0, { ...blank, base: p.base === YEH ? ALEF_MAKSURA : p.base }, go(i + 1, j, pending, false)) : carries ? step(0, final ? { ...blank, base: ALEF_MAKSURA } : blank, go(i + 1, j, "", false)) : null, unwritten]);
      }
      if (!p || !blank) return j === word.length ? { cost: 0, letters: [] } : null;
      const ways: (Way | null)[] = [];
      // A connecting alif stands before a still letter, at the start or after a
      // prefix, and in al-ismu (al-Hujurat 11) before a lam that moves.
      if (wasl && p.base === ALEF && i === 0 && c0 !== "ʾ") ways.push(step(0, { ...blank, base: HAMZAT_WASL }, go(i + 1, j, "", false)));
      if (p.base === HAMZAT_WASL || wasl && p.base === ALEF && i <= 3 && /^[^aiuāīūə]{2}/u.test(word.slice(j)) && !/[āīū]$/u.test(word.slice(0, j)))
        ways.push(step(0, { ...blank, base: HAMZAT_WASL }, go(i + 1, j, "", false)));
      const seat = [ALEF, WAW, YEH, ALEF_MAKSURA, HAMZAT_WASL].includes(p.base);
      if (tanwin && [ALEF, ALEF_MAKSURA].includes(p.base)) ways.push(step(0, blank, go(i + 1, j, "", false)));
      else if (seat || [DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(p.base)) ways.push(step(p.base === HAMZAT_WASL ? 4 : 2, { ...blank, silent: "always" }, go(i + 1, j, "", false)));
      const c = word[j];
      const small = p.base === SMALL_YEH || p.base === SMALL_WAW;
      const other = c === "y" && (p.base === SMALL_YEH || p.base === ALEF) ? YEH : c === "w" && p.base === SMALL_WAW ? WAW : c === "s" && p.base === SAD ? SEEN : undefined;
      const own = consonant(p.base) === c && c || other, changed = !own && c === "ʾ" && (seat || small || p.base === DAGGER_ALIF);
      // Dad and za are written together where the readers differ (1105).
      if (c === "ẓ" && p.base === DAD && letters[i + 1]?.base === ZAH) ways.push(step(0, { ...blank, silent: "always" }, go(i + 1, j, "", false)));
      if (c && (own || changed)) for (const n of word[j + 1] === c ? [2, 1] : [1]) {
        const k = j + n, v = word[k] ?? "";
        // Two letters of the script, as in the Name, share the doubled sound.
        const cost = (changed ? 1 : other === YEH && p.base === ALEF ? 3 : other ? 1 : 0) + (n === 1 && c === "y" && v === "" && word[k] === "y" ? 3 : 0) + (n === 2 && letters[i + 1] && consonant(letters[i + 1]!.base) === c ? 1 : 0);
        const letter: FittedLetter = { ...blank, base: changed ? hamzaOn(p.base) : other ?? p.base, shadda: n === 2, sound: j };
        if (v in SHORT) {
          // One hamza is written for two: a'unzila.
          const second = c === "ʾ" && word[k + 1] === "ʾ" ? SHORT[word[k + 2] ?? ""] : undefined;
          if (second) {
            const rest = go(i + 1, k + 3, "", false);
            ways.push(step(cost, { ...letter, vowel: SHORT[v]! }, step(5, { ...letter, vowel: second, sound: k + 1 }, rest)));
          }
          if (word[k + 1] === "n" && k + 2 === word.length) ways.push(step(cost, { ...letter, tanwin: v === "a" ? "fath" : v === "i" ? "kasr" : "damm" }, go(i + 1, k + 2, "", true)));
          ways.push(step(cost, { ...letter, vowel: SHORT[v]! }, go(i + 1, k + 1, "", false)));
        } else if (v in LONG) ways.push(step(cost, { ...letter, vowel: SHORT[LONG[v]!]! }, go(i + 1, k + 1, LONG[v]!, false)));
        else if (v === "ə") {
          const nth = [...word.slice(0, k)].filter((x) => x === "ə").length;
          if (shortened[nth]) ways.push(step(cost, { ...letter, vowel: shortened[nth]!, shortened: true }, go(i + 1, k + 1, "", false)));
        } else ways.push(step(cost, { ...letter, sukun: n === 1 }, go(i + 1, k, "", false)));
      }
      return best(ways);
    })();
    memo.set(key, way);
    return way;
  };
  const written = go(0, 0, "", false)?.letters;
  // The link of the pronoun is left to the rule of the pronoun (158).
  const last = written?.at(-1), owner = written?.at(-2);
  return last && owner && last.letter === owner.letter && owner.base === HEH ? written!.slice(0, -1) : written;
}

/** The sounds of the aligned lexical word, without its silent letters. */
export function lexicalSounds(word: Word): string {
  let known = lexical.get(word);
  if (known === undefined) lexical.set(word, known = readLexical(word));
  return known;
}
const lexical = new WeakMap<Word, string>();
function readLexical(word: Word): string {
  const letters = word.letters.map((l, i): ReadingPosition => ({ word: 0, letter: i, range: [l.start, l.end], base: l.base, vowel: l.vowel, tanwin: l.tanwin,
    shadda: l.shadda, sukun: l.sukun, silent: null }));
  return letterSounds(letters.map((l, i) => ({ ...l, base: HAFS_READING_EXCEPTIONS.consonantSubstitution?.(letters, i) ?? l.base, silent: hafsSilentCarrier(letters, i) ?? null })))
    // One letter written alone before its doubled like: yudrik-kumu.
    .replace(/([^lʾaiuāīū])\1\1/gu, "$1$1")
    .replace(/^ʾāʿjamiyyun$/u, "ʾaʾaʿjamiyyun"); // the alif is a hamza that Hafs softens (185)
}
