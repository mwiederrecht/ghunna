import { ALEF_HAMZA_ABOVE, DAGGER_ALIF, FEH, HAMZA, REH, TEH, WAW, YEH } from "../../chars.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";

/** Al-Wāfī on Shāṭibiyyah 638: Nāfiʿ softens the medial hamzah in
 * interrogative araʾayta and its inflections, not ordinary raʾayta. */
export function qalunAraayta(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  const prefix = positions[0] && [WAW, FEH].includes(positions[0]!.base) ? 1 : 0;
  const interveningFa = positions[prefix + 1]?.base === FEH ? 1 : 0;
  const hamzaIndex = prefix + interveningFa + 2;
  if (positions[prefix]?.base !== ALEF_HAMZA_ABOVE || positions[prefix + interveningFa + 1]?.base !== REH ||
      positions[hamzaIndex]?.base !== DAGGER_ALIF || positions[hamzaIndex + 1]?.base !== YEH || positions[hamzaIndex + 2]?.base !== TEH) return undefined;
  const normalized = positions.map((p, i) => i === hamzaIndex ? { ...p, base: HAMZA, vowel: "fatha" as const, sukun: false, silent: null } : p);
  const items = resolveWord(normalized, { start, stop })
    .map((item): ReadingItem => item.kind === "hamzah" && item.origin.letter === hamzaIndex ? { ...item, state: "softened" } : item);
  const h = positions[hamzaIndex]!;
  return { items, choice: { origin: { word: h.word, letter: h.letter, range: h.range }, rule: "hamzatayn-kalima",
    name: { arabic: "همز أرأيت", transliteration: "hamz araʾayta", english: "the hamzah of araʾayta" },
    selected: "tashil", options: ["tashil"], description: "Nāfiʿ softens the medial hamzah of interrogative araʾayta", poemLines: [638] } };
}
