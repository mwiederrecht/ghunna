import { FEH, GHAIN, REH, TEH, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

type Site = Extract<FarshEntry<"passive">, { readonly surah: number }> & { readonly first: number };
/** Nāfiʿ uses passive yughfar in al-Baqarah and tughfar in al-Aʿrāf. */
export const QALUN_GHUFR: readonly Site[] = [
  { surah: 2, ayah: 57, word: 15, first: YEH, parameter: "fixed", readings: [{ name: "yughfar", option: "passive" }], poemLines: [456, 457] },
  { surah: 7, ayah: 161, word: 15, first: TEH, parameter: "fixed", readings: [{ name: "tughfar", option: "passive" }], poemLines: [456, 457] },
];

export function qalunGhufr(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== 4 || positions.some((p, i) => p.base !== [site.first, GHAIN, FEH, REH][i])) return undefined;
  const vowels = ["damma", null, "fatha", null] as const;
  const normalized = positions.map((p, i) => ({ ...p, vowel: vowels[i]!, tanwin: null, shadda: false, silent: null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
