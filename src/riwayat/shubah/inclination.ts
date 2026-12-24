import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, DAL, FEH, HAH, HAMZA_FAMILY, HEH, REH, TAH, WAW, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";

type Letter = { readonly base: number; readonly vowel: Vowel | null };
export interface InclinedLetter {
  /** `alif`: the long vowel at this letter is inclined, and the fatḥa and
   * the letter before it with it. `fatha`: only the short vowel here. */
  readonly sound: "alif" | "fatha";
  readonly letter: number;
  readonly lines: readonly number[];
}
export interface InclinationContext {
  readonly surah: number;
  readonly ayah: number;
  readonly word: number;
  /** Is the word stopped on? */
  readonly stop: boolean;
  /** Joined to a word that begins with a still letter. */
  readonly beforeStill: boolean;
}

/** Single words, by place (Kūfan count, words from 0) and letter of the alif. */
const PLACES: Readonly<Record<string, { readonly letter: number; readonly lines: readonly number[]; readonly stopOnly?: true }>> = {
  "8:17:11": { letter: 2, lines: [309] }, // ramā
  "9:109:16": { letter: 1, lines: [323] }, // hārin
  "17:72:4": { letter: 3, lines: [310] }, "17:72:8": { letter: 3, lines: [309] }, // aʿmā, twice
  "17:83:5": { letter: 3, lines: [312] }, // wa-naʾā: the hamzah and its alif, not the nūn
  "20:58:13": { letter: 2, lines: [309, 875], stopOnly: true }, // suwan
  "75:36:4": { letter: 2, lines: [309, 875], stopOnly: true }, // sudan
  "83:14:2": { letter: 1, lines: [320] }, // rāna
};
const OPENINGS: readonly { readonly surahs: readonly number[]; readonly base: number; readonly lines: readonly number[] }[] = [
  { surahs: [10, 11, 12, 13, 14, 15], base: REH, lines: [738] },
  { surahs: [20, 26, 27, 28], base: TAH, lines: [738] },
  { surahs: [36], base: YEH, lines: [738] },
  { surahs: [19], base: YEH, lines: [739] }, { surahs: [19], base: HEH, lines: [739] },
  { surahs: [20], base: HEH, lines: [739, 740] },
  { surahs: [40, 41, 42, 43, 44, 45, 46], base: HAH, lines: [740] },
];
const isAlif = (l?: Letter) => !!l && !l.vowel && [ALEF, DAGGER_ALIF, ALEF_MAKSURA].includes(l.base);

/** Index of the rāʾ of the verb raʾā, whatever is before or after it. A verb
 * whose hamzah is followed by a still letter for good (raʾaytu, raʾaw, raʾat)
 * has no alif and is left alone (649). */
export function raaVerb(word: readonly Letter[]): number {
  const at = word.findIndex((l) => l.base === REH);
  return at >= 0 && word.slice(0, at).every((l) => l.base === WAW || l.base === FEH) && word[at]!.vowel !== "kasra" &&
    !!word[at + 1] && HAMZA_FAMILY.has(word[at + 1]!.base) && isAlif(word[at + 2]) ? at : -1;
}
/** Index of the alif of adrā, always with a pronoun (adrākum, adrāka). */
function adraAlif(word: readonly Letter[]): number {
  if (!word[0] || !HAMZA_FAMILY.has(word[0].base) || word[1]?.base !== DAL || word[2]?.base !== REH) return -1;
  if (word[3]?.base === ALEF_MAKSURA && word[4]?.base === DAGGER_ALIF) return 4;
  return isAlif(word[3]) && word.length > 4 ? 3 : -1;
}

/** Every inclined sound of one word in Shuʿbah's reading, all of it full
 * imālah. The letters decide, the signs of the print are not read.
 *
 * raʾā before a still letter keeps only the rāʾ, since the alif is gone
 * (648). The poem reports for him also the hamzah there. Al-Nashr II 46 to 47
 * and al-Wāfī rule this out for the ways of al-Shāṭibiyyah and al-Taysīr, so
 * it is not returned. At a stop the word is whole again (649). */
export function shubahInclinations(word: readonly Letter[], at: InclinationContext): readonly InclinedLetter[] {
  if (at.ayah === 1 && at.word === 0) {
    const opening = OPENINGS.filter(({ surahs }) => surahs.includes(at.surah));
    if (opening.length) return word.flatMap((l, letter): InclinedLetter[] => {
      const row = opening.find(({ base }) => base === l.base);
      return row ? [{ sound: "alif", letter, lines: row.lines }] : [];
    });
  }
  const place = PLACES[`${at.surah}:${at.ayah}:${at.word}`];
  if (place) return place.stopOnly && !at.stop ? [] : [{ sound: "alif", letter: place.letter, lines: place.lines }];
  const ra = raaVerb(word);
  if (ra >= 0) {
    // Only an alif at the end of the word meets the letter after it: not raʾāka lladhīna (21:36).
    const cut = at.beforeStill && !at.stop && word.slice(ra + 2).every(isAlif), lines = cut ? [648] : [646];
    return [{ sound: "fatha", letter: ra, lines }, ...(cut ? [] : [{ sound: "alif" as const, letter: ra + 2, lines }])];
  }
  const adra = adraAlif(word);
  return adra >= 0 ? [{ sound: "alif", letter: adra, lines: [740] }] : [];
}
