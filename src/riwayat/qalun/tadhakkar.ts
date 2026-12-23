import { FEH, KAF, NOON, REH, TEH, THAL, WAW } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Nāfiʿ doubles the dhāl of tadhakkarūn everywhere the poem specifies. */
export const QALUN_TADHAKKAR: FarshEntry<"tashdid"> = {
  everywhere: "tadhakkarun", parameter: "fixed", readings: [{ name: "tadhdhakkarūn", option: "tashdid" }], poemLines: [677, 681],
};

export function qalunTadhakkar(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) && positions[0]!.vowel === "fatha" ? 1 : 0;
  if (positions.length !== offset + 6 || ![TEH, THAL, KAF, REH, WAW, NOON].every((base, i) => positions[offset + i]?.base === base) ||
      positions[offset]?.vowel !== "fatha" || positions[offset + 1]?.vowel !== "fatha" || positions[offset + 2]?.vowel !== "fatha" ||
      positions[offset + 3]?.vowel !== "damma" || positions[offset + 5]?.vowel !== "fatha") return undefined;
  const normalized = positions.map((p, i) => ({ ...p, silent: null,
    ...(i === offset + 1 || i === offset + 2 ? { shadda: true } : {}) }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
