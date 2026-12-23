import { AIN, ALEF, BEH, DAGGER_ALIF, DAL, HAMZA, HAMZAT_WASL, KAF, KHAH, LAM, NOON, SEEN, TEH, THAL, WAW, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { qalunSeparators } from "./separators.js";

type Site = Extract<FarshEntry<"fixed">, { readonly surah: number }> & {
  readonly bases: readonly number[];
  readonly vowels: readonly (Vowel | null)[];
  readonly doubled: readonly number[];
  readonly wasl?: readonly number[];
};
/** Al-Wāfī on 445–446. Locations use Qālūn's own verse and word count. */
export const QALUN_BAQARAH_FARSH: readonly Site[] = [
  { surah: 2, ayah: 8, word: 5, parameter: "fixed", readings: [{ name: "yukhādiʿūn", option: "fixed" }], poemLines: [445],
    bases: [YEH, KHAH, DAGGER_ALIF, DAL, AIN, WAW, NOON], vowels: ["damma", "fatha", null, "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 9, word: 11, parameter: "fixed", readings: [{ name: "yukadhdhibūn", option: "fixed" }], poemLines: [446],
    bases: [YEH, KAF, THAL, BEH, WAW, NOON], vowels: ["damma", "fatha", "kasra", "damma", null, "fatha"], doubled: [2] },
  { surah: 2, ayah: 118, word: 6, parameter: "fixed", readings: [{ name: "lā tasʾal", option: "fixed" }], poemLines: [479],
    bases: [TEH, SEEN, HAMZA, LAM], vowels: ["fatha", null, "fatha", null], doubled: [] },
  { surah: 2, ayah: 124, word: 6, parameter: "fixed", readings: [{ name: "wa-ttakhadhū", option: "fixed" }], poemLines: [484],
    bases: [WAW, ALEF, TEH, KHAH, THAL, WAW, ALEF], vowels: ["fatha", null, "fatha", "fatha", "damma", null, null], doubled: [2], wasl: [1] },
];

export function qalunBaqarahFarsh(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, base: site.wasl?.includes(i) ? HAMZAT_WASL : p.base, vowel: site.vowels[i]!, tanwin: null,
    shadda: site.doubled.includes(i), sukun: false, silent: null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...qalunSeparators(normalized).map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
