/** KFGQPC text profile; offsets are always into the original text. */
import {
  ALEF, BASE_LETTERS, DAGGER_ALIF, FATHA, DAMMA, KASRA, FATHATAN, DAMMATAN,
  KASRATAN, HAMZA, HAMZA_ABOVE, NOON, SHADDA, SMALL_WAW,
  SMALL_YEH, SUKUN, TATWEEL, WAW, YEH,
} from "../../chars.js";
import { TokenizeError, type Letter, type TokenizedVerse, type Word } from "../../tokenizer.js";

const HAMZA_BELOW = 0x0655;
const YEH_BARREE = 0x06d2;
const SMALL_HIGH_YEH = 0x06e7;
const SMALL_HIGH_NOON = 0x06e8;
/** The Mashriqī editions write sukūn as a small khāʾ head and keep U+0652
 * for the round zero on a silent letter, as the Maghribī ones do on alif. */
const KHAH_HEAD = 0x06e1;
const DOTLESS_BEH = 0x066e, ALEF_MADDA = 0x0622;
const invisible = new Set([0x200d, 0x200f]);
const signs = new Set([0x06d6, 0x06d7, 0x06d8, 0x06da, 0x06db, 0x06de, 0x06e9]);
/** Outcome signs: maddah, small mīm, imālah and tashīl dots, zeros, the
 * small sīn and the prostration line. They are evidence, never a cause. */
const hints = new Set([0x0653, 0x065c, 0x06dc, 0x06df, 0x06e0, 0x06e2, 0x06e4, 0x06ea, 0x06ec, 0x06ed]);

export function tokenizeKfgqpc(text: string): TokenizedVerse {
  const cps = [...text];
  const words: Word[] = [];
  const structural: TokenizedVerse["signs"] = [];
  let letters: Letter[] = [];
  let cur: Letter | null = null;
  let wordStart = 0;
  const close = (end: number) => {
    if (letters.length) words.push({ letters, start: wordStart, end, index: words.length });
    letters = [];
    cur = null;
  };
  const add = (base: number, start: number, end = start + 1): Letter => {
    if (!letters.length) wordStart = start;
    const letter: Letter = { base, start, end, vowel: null, tanwin: null, shadda: false,
      sukun: false, silent: null, ortho: [], hints: [] };
    letters.push(letter);
    cur = letter;
    return letter;
  };
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i]!.codePointAt(0)!;
    if (cp === 0x20 || cp === 0xa0) { close(i); continue; }
    if (invisible.has(cp)) continue;
    // A sign may occur between a base and its vowel (e.g. 2:82), so it
    // cannot end the current letter or word.
    if (signs.has(cp)) { structural.push({ cp, afterWord: words.length - (letters.length ? 0 : 1), at: i }); continue; }
    if (BASE_LETTERS.has(cp)) { add(cp, i); continue; }
    // Both are written for yāʾ: at the end of a word, or without its dots
    // under a softened hamzah.
    if (cp === YEH_BARREE || cp === DOTLESS_BEH) { add(YEH, i); continue; }
    if (cp === ALEF_MADDA) { add(ALEF, i).hints.push(0x0653); continue; }
    if (cp === DAGGER_ALIF || cp === SMALL_WAW || cp === SMALL_YEH) { add(cp, i); continue; }
    if (cp === TATWEEL) {
      const next = cps[i + 1]?.codePointAt(0);
      if (next === HAMZA_ABOVE || next === HAMZA_BELOW) { add(HAMZA, i, i + 2); i++; continue; }
      if (next === SMALL_HIGH_YEH) { add(SMALL_YEH, i, i + 2); i++; continue; }
      continue; // typographic extender with no phonological position
    }
    if (cp === SMALL_HIGH_YEH || cp === SMALL_HIGH_NOON) { add(cp === SMALL_HIGH_NOON ? NOON : SMALL_YEH, i); continue; }
    if (!cur) throw new TokenizeError(`KFGQPC mark without base U+${cp.toString(16)}`, i);
    const l: Letter = cur;
    if (cp === FATHA || cp === DAMMA || cp === KASRA) {
      if (l.vowel) throw new TokenizeError("two vowels on one letter", i);
      l.vowel = cp === FATHA ? "fatha" : cp === DAMMA ? "damma" : "kasra";
    } else if ([FATHATAN, DAMMATAN, KASRATAN, 0x0657, 0x065e, 0x0656].includes(cp)) {
      if (l.tanwin) throw new TokenizeError("two tanwin on one letter", i);
      l.tanwin = cp === FATHATAN || cp === 0x0657 ? "fath" : cp === DAMMATAN || cp === 0x065e ? "damm" : "kasr";
    } else if (cp === SHADDA) l.shadda = true;
    else if (cp === SUKUN || cp === KHAH_HEAD) l.sukun = true;
    else if (cp === HAMZA_ABOVE || cp === HAMZA_BELOW) {
      if (l.base === DAGGER_ALIF || ((l.base === YEH || l.base === WAW) && !l.sukun && !l.vowel)) l.base = HAMZA;
      else add(HAMZA, i);
    } else if (hints.has(cp)) l.hints.push(cp);
    else throw new TokenizeError(`unknown KFGQPC codepoint U+${cp.toString(16)}`, i);
    if (cur === l) l.end = i + 1;
  }
  close(cps.length);
  if (!words.length) throw new TokenizeError("no letters in input", 0);
  // KFGQPC writes a word-initial, vowelled connecting alif as ordinary alif.
  // An explicit list of lexical exceptions is required before classification.
  // Preserve the current representation here until that list is established.
  return { words, signs: structural, text, profile: "kfgqpc" };
}
