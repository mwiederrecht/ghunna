import { ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, DAL, HEH, SHEEN, WAW, WAW_HAMZA } from "../../chars.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

/** Al-Wāfī on 1022: Qālūn softens the second, ḍammah hamzah with or
 * without the separating alif. The Madanī word count is used here. */
export const QALUN_ASHHADU = {
  surah: 43, ayah: 18, word: 7, parameter: "ashhaduFasl",
  readings: [{ name: "tashīl with separating alif", option: "fasl" },
    { name: "tashīl without separating alif", option: "no-fasl" }], poemLines: [1022],
} as const;

export function qalunAshhadu(positions: readonly ReadingPosition[], start: boolean, stop: boolean,
  selected: "fasl" | "no-fasl"): ReadingItem[] | undefined {
  const bases = [ALEF_HAMZA_ABOVE, DAGGER_ALIF, SHEEN, HEH, DAL, WAW, ALEF];
  if (positions.length !== bases.length || positions.some((position, i) => position.base !== bases[i])) return undefined;
  const first = { ...positions[0]!, vowel: "fatha" as const, tanwin: null, shadda: false, silent: null };
  const separator = { ...positions[1]!, role: "hamza-fasl" as const, vowel: null, tanwin: null, shadda: false, silent: null };
  // The underlying second hamzah shares the printed separator's origin; its
  // identity and ḍammah come from the cited reading, not a printed sign.
  const second = { ...positions[1]!, base: WAW_HAMZA, vowel: "damma" as const, tanwin: null, shadda: false, silent: null };
  const rest = positions.slice(2).map((position, i) => ({ ...position, vowel: [null, "kasra", "damma", null, null][i] as "kasra" | "damma" | null,
    tanwin: null, shadda: false, silent: i === 4 ? "always" as const : null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: QALUN_ASHHADU.word, utteranceStart: start },
    ...[first, ...(selected === "fasl" ? [separator] : []), second, ...rest].map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: QALUN_ASHHADU.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, QALUN_READING_EXCEPTIONS).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
