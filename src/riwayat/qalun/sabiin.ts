import { ALEF, BEH, DAGGER_ALIF, HAMZAT_WASL, LAM, NOON, SAD, WAW, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

type Site = Extract<FarshEntry<"without-hamzah">, { readonly surah: number }> & { readonly long: number };
/** Nāfiʿ reads the three ṣābiʾīn/ṣābiʾūn words without hamzah. */
export const QALUN_SABIIN: readonly Site[] = [
  { surah: 2, ayah: 61, word: 6, long: YEH, parameter: "fixed", readings: [{ name: "ṣābīn without hamzah", option: "without-hamzah" }], poemLines: [460, 461] },
  { surah: 5, ayah: 71, word: 5, long: WAW, parameter: "fixed", readings: [{ name: "ṣābūn without hamzah", option: "without-hamzah" }], poemLines: [460, 461] },
  { surah: 22, ayah: 17, word: 5, long: YEH, parameter: "fixed", readings: [{ name: "ṣābīn without hamzah", option: "without-hamzah" }], poemLines: [460, 461] },
];

export function qalunSabiin(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const bases = [WAW, ALEF, LAM, SAD, DAGGER_ALIF, BEH, site.long, NOON];
  if (positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  const normalized = positions.map((p, i) => i === 1 ? { ...p, base: HAMZAT_WASL, vowel: null } :
    i === 3 ? { ...p, vowel: "fatha" as const, shadda: true } :
    i === 5 ? { ...p, vowel: site.long === WAW ? "damma" as const : "kasra" as const } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
