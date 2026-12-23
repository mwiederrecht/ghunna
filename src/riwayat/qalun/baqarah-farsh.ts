import { AIN, ALEF, BEH, DAGGER_ALIF, DAL, HAMZA, HAMZAT_WASL, HEH, KAF, KHAH, LAM, MEEM, NOON, REH, SEEN, SMALL_WAW, TAH, TEH, THAL, WAW, YEH, YEH_HAMZA } from "../../chars.js";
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
  readonly linkingFinal?: boolean;
};
/** Al-Wāfī on 445–446. Locations use Qālūn's own verse and word count. */
export const QALUN_BAQARAH_FARSH: readonly Site[] = [
  { surah: 2, ayah: 8, word: 5, parameter: "fixed", readings: [{ name: "yukhādiʿūn", option: "fixed" }], poemLines: [445],
    bases: [YEH, KHAH, DAGGER_ALIF, DAL, AIN, WAW, NOON], vowels: ["damma", "fatha", null, "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 9, word: 11, parameter: "fixed", readings: [{ name: "yukadhdhibūn", option: "fixed" }], poemLines: [446],
    bases: [YEH, KAF, THAL, BEH, WAW, NOON], vowels: ["damma", "fatha", "kasra", "damma", null, "fatha"], doubled: [2] },
  { surah: 2, ayah: 80, word: 6, parameter: "fixed", readings: [{ name: "khaṭīʾātuhu", option: "fixed" }], poemLines: [463],
    bases: [KHAH, TAH, YEH, HAMZA, DAGGER_ALIF, TEH, HEH, SMALL_WAW], vowels: ["fatha", "kasra", null, "fatha", null, "damma", "damma", null], doubled: [] },
  { surah: 2, ayah: 97, word: 7, parameter: "fixed", readings: [{ name: "wa-mīkāʾila", option: "fixed" }], poemLines: [473],
    bases: [WAW, MEEM, YEH, KAF, DAGGER_ALIF, YEH_HAMZA, LAM], vowels: ["fatha", "kasra", null, "fatha", null, "kasra", "fatha"], doubled: [] },
  { surah: 2, ayah: 118, word: 6, parameter: "fixed", readings: [{ name: "lā tasʾal", option: "fixed" }], poemLines: [479],
    bases: [TEH, SEEN, HAMZA, LAM], vowels: ["fatha", null, "fatha", null], doubled: [] },
  { surah: 2, ayah: 124, word: 6, parameter: "fixed", readings: [{ name: "wa-ttakhadhū", option: "fixed" }], poemLines: [484],
    bases: [WAW, ALEF, TEH, KHAH, THAL, WAW, ALEF], vowels: ["fatha", null, "fatha", "fatha", "damma", null, null], doubled: [2], wasl: [1] },
  { surah: 2, ayah: 176, word: 1, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
  { surah: 2, ayah: 176, word: 8, parameter: "fixed", readings: [{ name: "wa-lākin", option: "fixed" }], poemLines: [498],
    bases: [WAW, LAM, DAGGER_ALIF, KAF, NOON], vowels: ["fatha", "fatha", null, "kasra", "kasra"], doubled: [], linkingFinal: true },
  { surah: 2, ayah: 176, word: 9, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
  { surah: 2, ayah: 188, word: 15, parameter: "fixed", readings: [{ name: "wa-lākin", option: "fixed" }], poemLines: [498],
    bases: [WAW, LAM, DAGGER_ALIF, KAF, NOON], vowels: ["fatha", "fatha", null, "kasra", "kasra"], doubled: [], linkingFinal: true },
  { surah: 2, ayah: 188, word: 16, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
];

export function qalunBaqarahFarsh(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, base: site.wasl?.includes(i) ? HAMZAT_WASL : p.base,
    vowel: site.linkingFinal && stop && i === positions.length - 1 ? null : site.vowels[i]!, tanwin: null,
    shadda: site.doubled.includes(i), sukun: false, silent: null }));
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...qalunSeparators(normalized).map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
