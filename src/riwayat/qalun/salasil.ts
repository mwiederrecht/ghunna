import { ALEF, DAGGER_ALIF, LAM, QAF, REH, SEEN, WAW, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

type Site = Extract<FarshEntry<"fixed">, { readonly surah: number }> & { readonly bases: readonly number[] };
/** Al-Wāfī on Shāṭibiyyah 1093–1095: Nāfiʿ has tanwīn in all three. */
export const QALUN_SALASIL: readonly Site[] = [
  { surah: 76, ayah: 4, word: 3, parameter: "fixed", readings: [{ name: "salāsilan", option: "fixed" }], poemLines: [1093], bases: [SEEN, LAM, DAGGER_ALIF, SEEN, LAM, ALEF] },
  { surah: 76, ayah: 15, word: 7, parameter: "fixed", readings: [{ name: "qawārīran", option: "fixed" }], poemLines: [1094, 1095], bases: [QAF, WAW, ALEF, REH, YEH, REH, ALEF] },
  { surah: 76, ayah: 16, word: 0, parameter: "fixed", readings: [{ name: "qawārīran", option: "fixed" }], poemLines: [1094, 1095], bases: [QAF, WAW, ALEF, REH, YEH, REH, ALEF] },
];

export function qalunSalasil(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const last = positions.length - 1;
  const normalized = positions.map((p, i) => ({ ...p, silent: null,
    ...(i === last - 1 ? { vowel: null, tanwin: "fath" as const } : {}),
    ...(i === last ? { vowel: null, tanwin: null } : {}) }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
