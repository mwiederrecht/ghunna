import { ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, HEH, MEEM, NOON, TEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, MaddOverride, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";

/** Al-Wāfī on Shāṭibiyyah 559–560: retain the alif and soften the hamzah. */
export const QALUN_HA_ANTUM: FarshEntry<"tashil"> = {
  everywhere: JSON.stringify([[HEH, "fatha", null, false], [DAGGER_ALIF, null, null, false], [ALEF, null, null, false],
    [NOON, null, null, false], [TEH, "damma", null, false], [MEEM, null, null, false]]),
  parameter: "fixed", readings: [{ name: "tashīl with alif", option: "tashil" }], poemLines: [559, 560],
};

export function qalunHaAntum(positions: readonly ReadingPosition[], start: boolean, stop: boolean, params: RiwayahParams):
  { items: ReadingItem[]; choice: LexicalChoice; madd: MaddOverride } | undefined {
  const bases = [HEH, DAGGER_ALIF, ALEF, NOON, TEH, MEEM];
  if (positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  if (params.maddMunfasil !== 2 && params.maddMunfasil !== 4) throw new RangeError("Qālūn munfaṣil must be 2 or 4");
  // Ghayth on Āl ʿImrān 66 and 119, al-Nashr on hāntum hāʾulāʾi: with a
  // separated madd of 4 this alif may be 2 or 4, because the hamzah after it
  // is softened. With a separated madd of 2 it is 2; it is never the longer.
  const length = params.haAntum ?? params.maddMunfasil;
  if (length !== 2 && length !== 4) throw new RangeError("Invalid length for hā antum");
  const normalized = positions.map((p, i) => i === 0 ? { ...p, vowel: "fatha" as const } :
    i === 2 ? { ...p, base: ALEF_HAMZA_ABOVE, vowel: "fatha" as const, sukun: false, silent: null } : p);
  const items = resolveWord(normalized, { start, stop })
    .map((item): ReadingItem => item.kind === "hamzah" && item.origin.letter === 2 ? { ...item, state: "softened" } : item);
  if (length > params.maddMunfasil) throw new RangeError("Hā antum cannot be longer than the separated madd");
  const h = positions[2]!, a = positions[1]!;
  return { items, choice: { origin: { word: h.word, letter: h.letter, range: h.range }, rule: "hamzatayn-kalima",
    name: { arabic: "همز هأنتم", transliteration: "hamz ha-antum", english: "the hamzah of hā antum" },
    selected: "tashil", options: ["tashil"], description: "the hamzah of hā antum is softened after the retained alif", poemLines: [559, 560] },
    madd: { origin: { word: a.word, letter: a.letter, range: a.range }, end: h.range[1], rule: "madd-munfasil", selected: length,
      options: params.maddMunfasil === 2 ? [2] : [2, 4], poemLines: [559, 560], description: "the alif of hā antum is retained before the softened hamzah: 2 counts with a separated madd of 2, and 2 or 4 with a separated madd of 4" } };
}
