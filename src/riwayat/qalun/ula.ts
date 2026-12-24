import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, DAL, HAMZAT_WASL, LAM, WAW, WAW_HAMZA } from "../../chars.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import type { WordRule } from "../common/word-reader.js";
import { resolveWord } from "../common/resolve-word.js";

const FIRST = [AIN, ALEF, DAL, ALEF], SECOND = [ALEF, LAM, ALEF, WAW_HAMZA, LAM, ALEF_MAKSURA, DAGGER_ALIF];
const spelled = (word: readonly ReadingPosition[] | undefined, bases: readonly number[]) =>
  word?.length === bases.length && word.every((p, i) => p.base === bases[i]);

/** The three starts and connected reading, al-Wāfī at Shāṭibiyyah 230–233.
 * ʿĀdan al-ūlā stands once in the Qurʾān; the pair of words identifies it. */
export const qalunUlaReading: WordRule = ({ positions, previousWord, next, start, stop, params }) => {
  if (spelled(positions, FIRST) && spelled(next, SECOND)) return { items: resolveWord(positions.map((p, i) => i === 2 ? { ...p, vowel: null, tanwin: "fath" as const } :
    i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p), { start, stop }) };
  if (!spelled(positions, SECOND) || !spelled(previousWord, FIRST)) return undefined;
  const choice = start ? (params.ulaStart ?? "original") : "connected-naql";
  if (!["original", "wasl-naql", "lam-naql", "connected-naql"].includes(choice)) throw new RangeError("Unsupported al-ūlā start");
  const original = choice === "original";
  const secondPositions = positions.map((p, i) => {
    if (i === 0) return { ...p, base: HAMZAT_WASL, vowel: null, shadda: false, silent: null };
    if (i === 1) return { ...p, vowel: original ? null : "damma" as const, shadda: !start, sukun: original, silent: null };
    if (i === 2) return original ? { ...p, base: ALEF_HAMZA_ABOVE, vowel: "damma" as const, silent: null } : { ...p, vowel: null, silent: "always" as const };
    if (i === 3) return original ? { ...p, base: WAW, vowel: null, shadda: false, sukun: false, silent: null } : { ...p, vowel: null, shadda: false, silent: null };
    return p;
  });
  const items = resolveWord(secondPositions, { start: original || choice === "wasl-naql", stop }).map((item): ReadingItem =>
    item.kind === "wasl" && !original ? { ...item, naql: true } : item);
  const target = original ? positions[0]! : positions[1]!;
  return { items, choices: [{ origin: { word: target.word, letter: target.letter, range: target.range }, rule: original ? "hamzat-wasl" : "naql",
      name: { arabic: "عاداً الأولى", transliteration: "ʿādan al-ūlā", english: "the reading of ʿādan al-ūlā" },
      selected: choice, options: start ? ["original", "wasl-naql", "lam-naql"] : ["connected-naql"],
      description: original ? "start with the original connecting hamzah, a sākin lām and the original ḍammah hamzah" :
        choice === "lam-naql" ? "start on the moving lām; replace the following wāw with a sākin hamzah" :
        choice === "wasl-naql" ? "start with hamzat al-waṣl and the moving lām; replace the following wāw with a sākin hamzah" :
        "transfer the hamzah's ḍammah to the lām, merge the tanwīn into it and replace the wāw with a sākin hamzah",
      poemLines: [230, 231, 232, 233] }] };
};
