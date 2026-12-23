import { ALEF, DAGGER_ALIF, FEH, HAMZA_FAMILY, KAF, REH, WAW, YEH, ZAIN } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on 553: Nāfiʿ reads the final hamzah in every occurrence. */
export const QALUN_ZAKARIYYA: FarshEntry<"hamza"> = {
  everywhere: "zakariyya", parameter: "fixed", readings: [{ name: "zakariyyāʾ", option: "hamza" }], poemLines: [553],
};

export function qalunZakariyya(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) && positions[0]!.vowel === "fatha" ? 1 :
    positions[0]?.base === YEH && positions[0].vowel === "fatha" && positions[1]?.base === DAGGER_ALIF ? 2 : 0;
  if (positions.length !== offset + 6 || ![ZAIN, KAF, REH, YEH, ALEF].every((base, i) => positions[offset + i]?.base === base) ||
      !HAMZA_FAMILY.has(positions[offset + 5]?.base ?? -1) || positions[offset]?.vowel !== "fatha" ||
      positions[offset + 1]?.vowel !== "fatha" || positions[offset + 2]?.vowel !== "kasra" ||
      positions[offset + 3]?.vowel !== "fatha" || !positions[offset + 3]?.shadda) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, silent: null,
    ...(i === offset && !offset ? { shadda: false } : {}) }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
