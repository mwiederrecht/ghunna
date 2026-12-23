import { ALEF, DAGGER_ALIF, HEH, NOON, REH, TEH, WAW, ZAH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

type Site = Extract<FarshEntry<"doubled">, { readonly surah: number }> & { readonly bases: readonly number[] };
/** Al-Wāfī on Shāṭibiyyah 465: the ẓāʾ is doubled in both places. */
export const QALUN_TAZAHARA: readonly Site[] = [
  { surah: 2, ayah: 84, word: 10, parameter: "fixed", readings: [{ name: "doubled ẓāʾ", option: "doubled" }], poemLines: [465],
    bases: [TEH, ZAH, DAGGER_ALIF, HEH, REH, WAW, NOON] },
  { surah: 66, ayah: 4, word: 8, parameter: "fixed", readings: [{ name: "doubled ẓāʾ", option: "doubled" }], poemLines: [465],
    bases: [TEH, ZAH, DAGGER_ALIF, HEH, REH, ALEF] },
];

export function qalunTazahara(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => i === 1 ? { ...p, shadda: true, vowel: "fatha" as const } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
