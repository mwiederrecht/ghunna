import { ALEF, DAGGER_ALIF, HAMZA, LAM, NOON } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, MaddOverride, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 171–175 and 229: Nāfiʿ transfers the second
 * lexical hamzah to lām. The interrogative waṣl has ibdāl or tashīl;
 * ibdāl permits 6 or 2 before the temporarily moving lām. */
export const QALUN_ALAN: readonly FarshEntry<"ibdal" | "tashil">[] = [
  { surah: 10, ayah: 51, word: 6, parameter: "interrogativeWasl", readings: [{ name: "alif replacement", option: "ibdal" }, { name: "softening", option: "tashil" }], poemLines: [171, 175, 229] },
  { surah: 10, ayah: 91, word: 0, parameter: "interrogativeWasl", readings: [{ name: "alif replacement", option: "ibdal" }, { name: "softening", option: "tashil" }], poemLines: [171, 175, 229] },
];

export function qalunAlan(positions: readonly ReadingPosition[], start: boolean, stop: boolean, params: RiwayahParams):
  { items: ReadingItem[]; choice: LexicalChoice; madd?: MaddOverride } | undefined {
  const bases = [HAMZA, ALEF, LAM, DAGGER_ALIF, NOON];
  if (positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  const selected = params.interrogativeWasl ?? "ibdal", length = params.alanIbdalLength ?? 6;
  if (selected !== "ibdal" && selected !== "tashil") throw new RangeError("Unsupported interrogative waṣl reading");
  if (length !== 2 && length !== 6) throw new RangeError("Unsupported āl-āna length");
  const normalized = positions.map((p, i) => i === 0 || i === 2 ? { ...p, vowel: "fatha" as const, silent: null } :
    i === 1 || i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  const items: ReadingItem[] = [];
  for (const item of resolveReading("", input).items) {
    if (item.kind === "verse-boundary" || item.kind === "word-boundary") continue;
    if ("origin" in item && item.origin.letter === 1 && item.kind === "vowel" && selected === "tashil") {
      items.push({ kind: "hamzah", origin: item.origin, state: "softened", vowel: "fatha", base: ALEF });
      continue;
    }
    if ("origin" in item && item.origin.letter === 3 && item.kind === "vowel") {
      const lam = positions[2]!;
      items.push({ kind: "hamzah", origin: { word: lam.word, letter: lam.letter, range: lam.range }, state: "omitted", vowel: null });
    }
    items.push(item);
  }
  const a = positions[1]!, lam = positions[2]!;
  const choice: LexicalChoice = { origin: { word: a.word, letter: a.letter, range: a.range },
    rule: selected === "ibdal" ? "ibdal-hamzah" : "tashil-hamzah",
    name: { arabic: "آلآن", transliteration: "āl-āna", english: "interrogative āl-āna" }, selected, options: ["ibdal", "tashil"],
    description: "the following hamzah transfers its fatḥah to lām; the interrogative waṣl is replaced or softened", poemLines: [171, 175, 229] };
  return { items, choice, ...(selected === "ibdal" ? { madd: { origin: { word: a.word, letter: a.letter, range: a.range },
    end: lam.range[1], rule: "madd-lazim-kalimi-mukhaffaf" as const, selected: length, options: [6, 2], poemLines: [171, 175, 229],
    description: "the lām's original sukūn permits six counts and its transferred fatḥah permits two" } } : {}) };
}
