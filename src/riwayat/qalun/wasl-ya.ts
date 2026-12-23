import { AIN, ALEF_MAKSURA, BEH, DAL, FEH, HAMZAT_WASL, HEH, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SEEN, TEH, THAL, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** The named yāʾs before an unarticled waṣl, including the two Tā Hā
 * junctions which cross this edition's verse boundary (al-Wāfī 411–412). */
export function qalunWaslYah(word: readonly ReadingPosition[], source: Word, next: Word | undefined,
  ref: { readonly surah: number; readonly ayah: number } | undefined): { index: number; lines: readonly number[] } | undefined {
  const last = word.length - 1, original = source.letters[last];
  if (word.length !== source.letters.length || !original || ![YEH, ALEF_MAKSURA].includes(original.base) || original.vowel ||
      ![YEH, ALEF_MAKSURA].includes(word[last]?.base ?? -1) || word[last]?.vowel !== "fatha" || source.letters[last - 1]?.vowel !== "kasra") return undefined;
  const offsets = [0];
  if (word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha") offsets.push(1);
  for (const offset of [...offsets]) if (word[offset]?.base === LAM && word[offset]?.vowel === "kasra") offsets.push(offset + 1);
  const has = (bases: readonly number[]) => offsets.some((offset) => last - offset === bases.length && bases.every((base, i) => word[offset + i]?.base === base));
  const sourceWasl = next?.letters[0]?.base === HAMZAT_WASL && next.letters[1]?.base !== LAM;
  const begins = (bases: readonly number[]) => bases.every((base, i) => next?.letters[i]?.base === base);
  if (sourceWasl && ((has([NOON, FEH, SEEN]) && begins([HAMZAT_WASL, THAL, HEH, BEH])) ||
      (has([QAF, WAW, MEEM]) && begins([HAMZAT_WASL, TEH, KHAH, THAL])) ||
      (has([BEH, AIN, DAL]) && begins([HAMZAT_WASL, SEEN, MEEM])))) return { index: last, lines: [411, 412] };
  if (ref?.surah === 20 && ref.ayah === 41 && word[0]?.word === 9 && has([THAL, KAF, REH])) return { index: last, lines: [411, 412] };
  // The following verses start with a known kasrah hamzah. The sound is
  // lexical even if a caller has not supplied the following text.
  if (ref?.surah === 20 && ((ref.ayah === 13 && word[0]?.word === 10 && has([THAL, KAF, REH])) ||
      (ref.ayah === 39 && word[0]?.word === 2 && has([AIN, YEH, NOON])))) return { index: last, lines: [400] };
  return undefined;
}
