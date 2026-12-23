import { ALEF, DAGGER_ALIF, FEH, HAMZAT_WASL, LAM, WAW, YEH, YEH_HAMZA } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 965–966: Qālūn realizes the hamzah and does
 * not pronounce the yāʾ written after it, in connection or at a stop. */
type Site = Extract<FarshEntry<"hamza-only">, { readonly surah: number }>;
export const QALUN_ALLAI: readonly Site[] = [
  { surah: 33, ayah: 4, word: 11, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] },
  { surah: 58, ayah: 2, word: 11, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] },
  ...[0, 11].map((word): Site => ({ surah: 65, ayah: 4, word, parameter: "fixed", readings: [{ name: "realized hamzah without final yāʾ", option: "hamza-only" }], poemLines: [965, 966] })),
];

export function qalunAllai(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) ? 1 : 0;
  const bases = [ALEF, LAM, DAGGER_ALIF, YEH_HAMZA, YEH];
  if (positions.length !== offset + bases.length || bases.some((base, i) => positions[offset + i]?.base !== base)) return undefined;
  const normalized = positions.map((p, i) => i === offset ? { ...p, base: HAMZAT_WASL, vowel: null, shadda: false, silent: null } :
    i === offset + 1 ? { ...p, vowel: "fatha" as const, shadda: true, silent: null } :
    i === offset + 3 ? { ...p, vowel: "kasra" as const, shadda: false, silent: null } :
    i === offset + 4 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: "always" as const } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  const items = resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
  const y = positions[offset + 4]!;
  return { items, choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "silent",
    name: { arabic: "اللائي", transliteration: "al-lāʾī", english: "al-lāʾī" }, selected: "hamza-only", options: ["hamza-only"],
    description: "the hamzah is realized and the following written yāʾ is omitted", poemLines: [965, 966] } };
}
