import { AIN, BEH, DAD, DAL, FEH, GHAIN, HAH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, WAW, YEH, ZAH, ZAIN } from "../../chars.js";
import type { ClearConsonantPolicy } from "./clear-consonants.js";

/** The meetings of still letters in dispute, al-Wāfī 259–269 and 277–282, for
 * a reader who keeps all of them clear, as Nāfiʿ (by Qālūn) and ʿĀṣim do.
 * The predicates identify the lexical words from sounded consonants, never
 * from the print's assimilation marks. `reader` reads so by both of his
 * transmitters, `own` is named where the other one differs. */
export const clearInDispute = (reader: string, own: string): ClearConsonantPolicy => (reading, first, second) => {
  const bases = reading.items.filter((item) => "origin" in item && item.origin.word === first.origin.word &&
    (item.kind === "consonant" || item.kind === "hamzah")).map((item) => item.kind === "consonant" ? item.base : -1);
  const forms = [bases];
  if (bases.length && [WAW, FEH].includes(bases[0]!)) forms.push(bases.slice(1));
  const is = (...word: number[]) => forms.some((form) => form.length === word.length && form.every((base, i) => base === word[i]));
  const suffix = (...ending: number[]) => forms.some((form) => form.length >= ending.length && ending.every((base, i) => form[form.length - ending.length + i] === base));
  if (first.base === THAL && is(-1, THAL) && [TEH, ZAIN, SAD, DAL, SEEN, JEEM].includes(second.base))
    return { poemLines: [259, 260, 261], description: `${reader} reads the dhāl of idh clearly before this consonant` };
  if (first.base === DAL && (is(QAF, DAL) || is(LAM, QAF, DAL)) && [SEEN, THAL, DAD, ZAH, ZAIN, JEEM, SAD, SHEEN].includes(second.base))
    return { poemLines: [262, 263, 264, 265], description: `${own} reads the dāl of qad clearly before this consonant` };
  if (first.base === LAM && (is(BEH, LAM) || is(HEH, LAM)) && [TEH, THEH, ZAH, ZAIN, SEEN, NOON, TAH, DAD].includes(second.base))
    return { poemLines: [270, 271, 272, 273], description: `${reader} reads the lām of bal or hal clearly before this consonant` };
  // 266–269. Feminine tāʾ is a final still suffix following fatḥah,
  // including after the feminine verbal endings of defective verbs.
  const across = second.origin.source === "following" || second.origin.word !== first.origin.word;
  const previous = reading.items[reading.items.indexOf(first) - 1];
  if (across && first.base === TEH && first.originalSakin && previous?.kind === "vowel" &&
      previous.vowel === "fatha" && previous.length === "short" &&
      [SEEN, THEH, SAD, ZAIN, ZAH, JEEM].includes(second.base))
    return { poemLines: [266, 267, 268, 269], description: `${own} reads this feminine verbal tāʾ clearly before the following consonant` };
  if (first.base === REH && second.base === LAM && (suffix(GHAIN, FEH, REH) || suffix(SAD, BEH, REH) ||
      suffix(SHEEN, KAF, REH) || suffix(YEH, NOON, SHEEN, REH) || suffix(SAD, TAH, BEH, REH) || suffix(YEH, SEEN, REH)))
    return { poemLines: [279, 280], description: `${reader} reads this jussive rāʾ clearly before lām` };
  // Al-Wāfī on 277–278 enumerates these five jussive verbs; Qālūn
  // pronounces their final bāʾ clearly before the following fāʾ.
  if (first.base === BEH && second.base === FEH &&
      (is(YEH, GHAIN, LAM, BEH) || is(TEH, AIN, JEEM, BEH) || is(THAL, HEH, BEH) || is(YEH, TEH, BEH)))
    return { poemLines: [277, 278], description: `${own} reads this jussive bāʾ clearly before fāʾ` };
  if (first.base === LAM && second.base === THAL && is(YEH, FEH, AIN, LAM))
    return { poemLines: [277, 278], description: `${reader} reads the jussive lām of yafʿal clearly before dhāl` };
  if (first.base === FEH && second.base === BEH && is(NOON, KHAH, SEEN, FEH))
    return { poemLines: [277, 278], description: `${reader} reads the fāʾ of nakhsif clearly before bāʾ` };
  if (first.opening && first.base === DAL && second.base === THAL && reading.verseRef?.surah === 19)
    return { poemLines: [282], description: `${reader} keeps the final dāl of ṣād distinct before dhikr` };
  if (first.base === DAL && second.base === THEH && is(YEH, REH, DAL))
    return { poemLines: [282], description: `${reader} reads dāl clearly in yurid thawāba` };
  if (first.base === THEH && second.base === TEH && bases.some((base, i) =>
      base === LAM && bases[i + 1] === BEH && bases[i + 2] === THEH && bases[i + 3] === TEH))
    return { poemLines: [282], description: `${reader} reads thāʾ clearly in the singular and plural forms of labithta` };
  if (first.base === THAL && second.base === TEH && (is(AIN, THAL, TEH) || is(NOON, BEH, THAL, TEH, HEH)))
    return { poemLines: [279, 280], description: `${reader} reads dhāl clearly before tāʾ in this cited word` };
  if (first.base === THEH && second.base === TEH && is(-1, REH, THEH, TEH, MEEM, HEH))
    return { poemLines: [279, 280], description: `${reader} reads thāʾ clearly before tāʾ in ūrithtumūhā` };
  return undefined;
};
