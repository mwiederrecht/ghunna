import { ALEF, REH, WAW, YEH, YEH_HAMZA } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 866: replace the hamzah by yāʾ and merge it. */
export const QALUN_RIYAN: FarshEntry<"ibdal-idgham"> = { surah: 19, ayah: 74, word: 8, parameter: "fixed",
  readings: [{ name: "yāʾ replacement and merger", option: "ibdal-idgham" }], poemLines: [866] };

export function qalunRiyan(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (positions.length !== 4 || positions.some((p, i) => p.base !== [WAW, REH, YEH, ALEF][i])) return undefined;
  const normalized = positions.map((p, i) => i === 2 ? { ...p, vowel: null, tanwin: "fath" as const, shadda: true, silent: null } :
    i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, silent: null, sukun: false } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  const items: ReadingItem[] = [];
  for (const item of resolveReading("", input).items) {
    if (item.kind === "verse-boundary" || item.kind === "word-boundary") continue;
    if (item.kind === "consonant" && item.origin.letter === 2) items.push({ kind: "hamzah", origin: item.origin, base: YEH_HAMZA, state: "replaced", vowel: null });
    items.push(item);
  }
  const y = positions[2]!;
  return { items, choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ibdal-hamzah",
    name: { arabic: "إبدال الهمز", transliteration: "ibdāl al-hamz", english: "hamzah replacement" },
    selected: "ibdal-idgham", options: ["ibdal-idgham"], description: "the hamzah is replaced with yāʾ and merged into the following yāʾ", poemLines: [866] } };
}
