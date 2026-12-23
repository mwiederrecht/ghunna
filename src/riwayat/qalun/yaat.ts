import { ALEF, HAH, MEEM, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 413: only sukūn for Qālūn in maḥyāya. */
export const QALUN_YAAT: readonly FarshEntry<"sukun">[] = [
  { surah: 6, ayah: 164, word: 4, parameter: "mahyaya", readings: [{ name: "sukūn", option: "sukun" }], poemLines: [413] },
];

export function qalunMahyaya(positions: readonly ReadingPosition[], start: boolean, stop: boolean, params: RiwayahParams):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (positions.length !== 6 || positions.some((p, i) => p.base !== [WAW, MEEM, HAH, YEH, ALEF, YEH][i])) return undefined;
  if (params.mahyaya !== undefined && params.mahyaya !== "sukun") throw new RangeError("Qālūn reads maḥyāya with sukūn");
  const normalized = positions.map((p, i) => i === 5 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: true, silent: null } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  const items = resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
  const y = positions[5]!;
  return { items, choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ya-idafah",
    name: { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" }, selected: "sukun", options: ["sukun"],
    description: "Qālūn reads this possessive yāʾ with sukūn, giving the preceding alif a necessary six-count madd", poemLines: [413] } };
}
