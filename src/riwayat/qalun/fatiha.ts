import { KAF, LAM, MEEM } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 108: Nāfiʿ reads maliki without an alif. */
export const QALUN_FATIHA: readonly FarshEntry<"qasr">[] = [
  { surah: 1, ayah: 3, word: 0, parameter: "fixed", readings: [{ name: "maliki", option: "qasr" }], poemLines: [108] },
];

export function qalunMaliki(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== 3 || positions.some((p, i) => p.base !== [MEEM, LAM, KAF][i])) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, vowel: i === 0 ? "fatha" as const : "kasra" as const, tanwin: null, shadda: false, silent: null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
