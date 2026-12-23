/** KFGQPC's eastern Uthmani encoding. All offsets are source codepoints. */
import {
  ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, DAGGER_ALIF, DAL, DAMMA, DAMMATAN,
  FATHA, FATHATAN, FEH, HAMZA, HAMZA_ABOVE, HAMZAT_WASL, KASRA, KASRATAN, NOON, REH, SHADDA,
  SMALL_WAW, SMALL_YEH, SUKUN, TATWEEL, WAW, YEH, YEH_HAMZA,
} from "../../chars.js";
import { TokenizeError, type Letter, type TokenizedVerse, type Word } from "../../tokenizer.js";

const STRUCTURE = new Set([0x06d6, 0x06d7, 0x06d8, 0x06d9, 0x06da, 0x06db, 0x06de, 0x06e9]);
// These are printed recitation outcomes or other non-phonemic signs, not rule inputs.
const HINTS = new Set([0x0653, 0x065c, 0x06dc, 0x06df, 0x06e0, 0x06e2, 0x06e4, 0x06ea, 0x06ec, 0x06ed]);

export function tokenizeKfgqpcUthmani(text: string): TokenizedVerse {
  const cps = [...text];
  const words: Word[] = [];
  const signs: TokenizedVerse["signs"] = [];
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
    // The supplied aya_text fields append the verse number as Arabic-Indic
    // digits after a space. It is metadata, not a word or recitation sign.
    // Only a terminal digit run is accepted; embedded digits remain errors.
    if (cp >= 0x0660 && cp <= 0x0669 && i > 0 &&
        (cps[i - 1] === " " || cps[i - 1] === "\u00a0") &&
        cps.slice(i).every((ch) => { const n = ch.codePointAt(0)!; return n >= 0x0660 && n <= 0x0669; })) break;
    if (cp === 0x200d || cp === 0x200f) continue;
    if (STRUCTURE.has(cp)) {
      signs.push({ cp, afterWord: words.length - (letters.length ? 0 : 1), at: i });
      continue;
    }
    if (cp === 0x0622) {
      // After an explicit initial hamzah it is the following madd alif, not
      // an additional hamzah (the supplied Dūrī/Sūsī 6:144 spelling).
      if (cur && (cur as Letter).base === HAMZA && (cur as Letter).vowel === "fatha") {
        add(ALEF, i).hints.push(0x0653);
        continue;
      }
      // Else a single precomposed glyph represents hamzah and its alif.
      add(ALEF_HAMZA_ABOVE, i).vowel = "fatha";
      add(ALEF, i);
      continue;
    }
    // In 2:72 the small alif after rāʾ is a hamzah seat, followed by a
    // standalone hamzah in this encoding. It is not an additional vowel.
    // The context is lexical spelling, independent of any outcome hint.
    const seatWord = letters.length === 6 && letters[0]?.base === FEH &&
      letters[1]?.base === HAMZAT_WASL && letters[2]?.base === DAL && letters[2]?.shadda &&
      letters[3]?.base === DAGGER_ALIF && letters[4]?.base === REH && letters[4]?.vowel === "fatha";
    if (cp === HAMZA && seatWord && cur && (cur as Letter).base === DAGGER_ALIF) {
      const seat = cur as Letter;
      seat.base = HAMZA;
      seat.end = i + 1;
      continue;
    }
    if (BASE_LETTERS.has(cp) || cp === 0x066e) { add(cp === 0x066e ? YEH_HAMZA : cp, i); continue; }
    if (cp === DAGGER_ALIF || cp === SMALL_WAW || cp === SMALL_YEH) { add(cp, i); continue; }
    if (cp === TATWEEL) {
      const next = cps[i + 1]?.codePointAt(0);
      if (next === HAMZA_ABOVE || next === 0x0655) { add(HAMZA, i, i + 2); i++; continue; }
      if (next === 0x06e7 || next === 0x06e8) {
        const after = cps[i + 2]?.codePointAt(0);
        // A vocalized or geminated small high yāʾ is a consonant, not ṣilah.
        const base = next === 0x06e8 ? NOON : [FATHA, DAMMA, KASRA, SHADDA].includes(after ?? -1) ? YEH : SMALL_YEH;
        add(base, i, i + 2); i++; continue;
      }
      continue;
    }
    if (cp === 0x06e7 || cp === 0x06e8) {
      const after = cps[i + 1]?.codePointAt(0);
      add(cp === 0x06e8 ? NOON : [FATHA, DAMMA, KASRA, SHADDA].includes(after ?? -1) ? YEH : SMALL_YEH, i);
      continue;
    }
    if (!cur) throw new TokenizeError(`KFGQPC mark without base U+${cp.toString(16)}`, i);
    const l: Letter = cur;
    if (cp === FATHA || cp === DAMMA || cp === KASRA) {
      if (l.vowel) throw new TokenizeError("two vowels on one letter", i);
      l.vowel = cp === FATHA ? "fatha" : cp === DAMMA ? "damma" : "kasra";
    } else if ([FATHATAN, DAMMATAN, KASRATAN, 0x0657, 0x065e, 0x0656].includes(cp)) {
      if (l.tanwin) throw new TokenizeError("two tanwin on one letter", i);
      l.tanwin = cp === FATHATAN || cp === 0x0657 ? "fath" : cp === DAMMATAN || cp === 0x065e ? "damm" : "kasr";
    } else if (cp === SHADDA) l.shadda = true;
    else if (cp === SUKUN || cp === 0x06e1) l.sukun = true;
    else if (cp === HAMZA_ABOVE || cp === 0x0655) {
      if (l.base === DAGGER_ALIF || ((l.base === YEH || l.base === WAW) && !l.sukun && !l.vowel)) l.base = HAMZA;
      else add(HAMZA, i);
    } else if (HINTS.has(cp)) l.hints.push(cp);
    else throw new TokenizeError(`unknown KFGQPC Uthmani codepoint U+${cp.toString(16)}`, i);
    if (cur === l) l.end = i + 1;
  }
  close(cps.length);
  if (!words.length) throw new TokenizeError("no letters in input", 0);
  return { words, signs, text, profile: "kfgqpc-uthmani" };
}
