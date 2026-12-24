import { ALEF, DAGGER_ALIF, HAMZA, HEH, LAM, MEEM, NOON, TEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";

type Site = Extract<FarshEntry<"tashil-no-fasl">, { readonly surah: number }> & { readonly bases: readonly number[] };
const names = [{ name: "tashīl without a separating alif", option: "tashil-no-fasl" }] as const;
/** Al-Wāfī on 189–194: the third hamzah becomes an alif, and no extra
 * separating alif is inserted between the first and softened second. */
export const QALUN_TRIPLE_HAMZA: readonly Site[] = [
  { surah: 7, ayah: 122, word: 2, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 20, ayah: 70, word: 1, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 26, ayah: 48, word: 1, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 43, ayah: 58, word: 1, parameter: "tripleHamza", readings: names, poemLines: [192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, LAM, HEH, TEH, NOON, ALEF] },
];

export function qalunTripleHamza(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => i === 0 || i === 1 ? { ...p, base: HAMZA, vowel: "fatha" as const, shadda: false, silent: null } :
    i === 2 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const items: ReadingItem[] = [];
  for (const item of resolveWord(normalized, { start, stop })) {
    if (item.kind === "hamzah" && item.origin.letter === 1) { items.push({ ...item, state: "softened" }); continue; }
    if (item.kind === "vowel" && item.origin.letter === 2 && item.length === "long") {
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "replaced", vowel: null });
      items.push({ ...item, cause: "hamza-replacement" });
      continue;
    }
    items.push(item);
  }
  const second = positions[1]!;
  return { items, choice: { origin: { word: second.word, letter: second.letter, range: second.range }, rule: "hamzatayn-kalima",
    name: { arabic: "الهمزات الثلاث", transliteration: "al-hamazāt al-thalāth", english: "three hamzahs in one word" },
    selected: "tashil-no-fasl", options: ["tashil-no-fasl"], poemLines: site.poemLines,
    description: "the second hamzah is softened without a separating alif; the third is replaced by alif" } };
}
