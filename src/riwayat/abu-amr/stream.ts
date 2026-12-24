import { ALEF, TEH, TEH_MARBUTA } from "../../chars.js";
import type { Tanwin, Vowel } from "../../tokenizer.js";
import type { Reading, ReadingItem } from "../common/phonology.js";
import { sounds } from "./sounds.js";

/** Writes the sounds of a reading in the transcription of `sounds`, so that
 * the rules of this folder work on what is read and not on a spelling. */
const LONG = { fatha: "ā", kasra: "ī", damma: "ū" } as const, SHORT = { fatha: "a", kasra: "i", damma: "u" } as const;
const TANWIN = { fath: "an", kasr: "in", damm: "un" } as const;
const AS_LONG: Record<string, string> = { a: "ā", e: "ē", æ: "ǣ", i: "ī", u: "ū" };
const cache = new Map<number, string>();
const consonant = (base: number) => {
  let c = cache.get(base);
  if (c === undefined) cache.set(base, c = sounds(String.fromCodePoint(base) + "\u064e")[0] ?? "");
  return c;
};

export interface SoundedWord {
  readonly index: number;
  readonly text: string;
  /** Where the letter with this index starts in `text`. */
  readonly at: ReadonlyMap<number, number>;
  /** The letter that sounds each character of `text`. */
  readonly letters: readonly number[];
  readonly stop: boolean;
  /** An alif is written after the last sound, as in ana (116). */
  readonly silentEnd: boolean;
}

/** The words of a reading, as they stand before a merger between words. A long
 * vowel that drops before a connecting hamza is still written, and a tanwin
 * that turns to an alif at a stop is written as tanwin: the rules ask which
 * word it is, and get the state from the reading. With `heard` the words are
 * as they sound in this state. */
export function soundedWords(reading: Reading, { heard = false }: { readonly heard?: boolean } = {}): readonly SoundedWord[] {
  const known = heard ? undefined : written.get(reading);
  if (known) return known;
  const words = write(reading, heard);
  if (!heard) written.set(reading, words);
  return words;
}
const written = new WeakMap<Reading, readonly SoundedWord[]>();
function write(reading: Reading, heard: boolean): readonly SoundedWord[] {
  const out: SoundedWord[] = [];
  let text = "", letters: number[] = [], at = new Map<number, number>(), silentEnd = false;
  const add = (s: string, letter: number) => { if (!at.has(letter)) at.set(letter, text.length); for (const _ of s) letters.push(letter); text += s; silentEnd = false; };
  const lengthen = (letter: number, long = AS_LONG[text.at(-1)!]!) => {
    text = text.slice(0, -1) + long; silentEnd = false; letters[letters.length - 1] = letter;
    if (!at.has(letter)) at.set(letter, text.length - 1);
  };
  const ending = (vowel: Vowel | null | undefined, tanwin: Tanwin | null | undefined, letter: number) => {
    if (vowel) add(SHORT[vowel], letter); else if (tanwin) add(TANWIN[tanwin], letter);
  };
  for (const item of reading.items) {
    if (item.kind === "word-boundary") {
      out.push({ index: item.afterWord, text, at, letters, stop: item.stop || !!reading.saktAfterWord?.has(item.afterWord), silentEnd });
      text = ""; letters = []; at = new Map(); silentEnd = false;
      continue;
    }
    if (item.kind === "verse-boundary") continue;
    const l = item.origin.letter;
    if (item.kind === "consonant") {
      const c = [TEH_MARBUTA, TEH].includes(item.sourceBase ?? 0) && !(heard && item.stopTail) ? "t" : consonant(item.base);
      add(item.geminated && !item.mergedFrom?.some((o) => o.word !== item.origin.word || o.source || isOwnLetter(reading.items, o, item.base)) ? c + c : c, l);
      if (!heard && item.stopTail && item.sakin) ending(item.sourceVowel, item.sourceTanwin, l);
    } else if (item.kind === "hamzah") {
      if (item.state === "realized") add("ʾ", l);
      else if (item.state === "softened") add("°", l);
      if (!heard && item.stopTail && item.vowel === null) ending(item.sourceVowel, item.sourceTanwin, l);
    } else if (item.kind === "vowel") {
      const vowel = item.vowel, inclined = item.quality === "imala" ? "ē" : item.quality === "taqlil" ? "ǣ" : undefined;
      if (item.length === "long") {
        const long = vowel === "fatha" && inclined || LONG[vowel];
        // The short vowel before it is the beginning of the same vowel.
        if (!heard && item.cause === "iwad" && text.endsWith("a")) { letters[letters.length - 1] = l; add("n", l); }
        else if (/[aeæiu]$/u.test(text)) lengthen(l, long); else add(long, l);
      } else add(item.intensity === "ikhtilas" ? "ə" : vowel === "fatha" && inclined ? inclined === "ē" ? "e" : "æ" : SHORT[vowel], l);
    } else if (item.kind === "tanwin") add(TANWIN[item.vowel], l);
    else if (!heard && item.kind === "omitted" && item.reason === "madd-before-wasl" && /[aeæiu]$/u.test(text)) lengthen(l);
    else if (item.kind === "omitted" && item.reason === "sun-article-lam") { if (!endsInDoubledLam(reading.items, item)) add("l", l); }
    else if (item.kind === "omitted" && item.base === ALEF && /[aiu]$/u.test(text)) silentEnd = true;
  }
  return out;
}
/** A still letter of the word that merged into its like: yudrik-kum. */
const isOwnLetter = (items: readonly ReadingItem[], o: { readonly word: number; readonly letter: number }, base: number) =>
  items.some((i) => i.kind === "consonant" && !!i.sakin && i.base === base && i.origin.word === o.word && i.origin.letter === o.letter);
/** In al-layl and alladhi the lam of the article and that of the word are one
 * written, doubled letter, which follows with both sounds. */
const endsInDoubledLam = (items: readonly ReadingItem[], lam: ReadingItem) => {
  const next = items[items.indexOf(lam) + 1];
  return next?.kind === "consonant" && "origin" in lam && next.origin.letter === lam.origin.letter && next.geminated;
};
