import { ALEF_HAMZA_ABOVE, BEH, HEH, LAM, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

export type AhabaReading = "ya" | "hamza";
/** Al-Wāfī 862 gives Qālūn yāʾ and hamzah; yāʾ follows its cited order. */
export const QALUN_AHABA: FarshEntry<AhabaReading> = {
  surah: 19, ayah: 18, word: 5, parameter: "liAhaba",
  readings: [{ name: "li-yahaba", option: "ya" }, { name: "li-ʾahaba", option: "hamza" }], poemLines: [862],
};

export function qalunAhaba(positions: readonly ReadingPosition[], start: boolean, stop: boolean, selected: AhabaReading): ReadingItem[] | undefined {
  if (selected !== "ya" && selected !== "hamza") throw new RangeError("Unsupported li-ahaba reading");
  if (positions.length !== 4 || ![LAM, ALEF_HAMZA_ABOVE, HEH, BEH].every((base, i) => positions[i]?.base === base)) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, base: i === 1 && selected === "ya" ? YEH : p.base,
    vowel: i === 0 ? "kasra" as const : "fatha" as const, tanwin: null, shadda: false, silent: null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, QALUN_READING_EXCEPTIONS).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
