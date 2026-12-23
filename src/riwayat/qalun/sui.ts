import { ALEF, BEH, HAMZA, HAMZAT_WASL, LAM, SEEN, WAW } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { CrossHamzaPair, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on Shāṭibiyyah 204–205: Qālūn has replacement and merger,
 * or the general softening. At a stop the original hamzah is realized. */
export function qalunSuiReading(positions: readonly ReadingPosition[], next: ReadingPosition | undefined,
  stopped: boolean, params: RiwayahParams): { items: ReadingItem[]; pair?: CrossHamzaPair } | undefined {
  if (positions.length !== 5 || positions.some((p, i) => p.base !== [BEH, ALEF, LAM, SEEN, WAW][i])) return undefined;
  if (!stopped && (!next || next.base !== 0x0625 || next.vowel !== "kasra")) return undefined;
  const selected = params.suiIlla ?? "ibdal-idgham";
  if (selected !== "ibdal-idgham" && selected !== "tashil") throw new RangeError("Unsupported bi-s-sūʾi reading");
  const origin = { word: positions[4]!.word, letter: positions[4]!.letter, range: positions[4]!.range };
  const useMerged = !stopped && selected === "ibdal-idgham";
  const normalized = positions.map((position, i) => i === 1 ? { ...position, base: HAMZAT_WASL, vowel: null } :
    i === 4 ? { ...position, vowel: useMerged ? "kasra" as const : null, tanwin: null, shadda: useMerged, sukun: false, silent: null } : position);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: false },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop: false }, { kind: "verse-end" }];
  const ordinary = resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
  const items: ReadingItem[] = [];
  for (const item of ordinary) {
    if ("origin" in item && item.origin.letter === origin.letter && item.kind === "consonant" && useMerged)
      items.push({ kind: "hamzah", origin, state: "replaced", vowel: "kasra", base: HAMZA });
    items.push(item);
    if ("origin" in item && item.origin.letter === origin.letter && item.kind === "vowel" && item.length === "long" && !useMerged) {
      items.push({ kind: "hamzah", origin, state: stopped ? "realized" : "softened", vowel: stopped ? null : "kasra", base: HAMZA,
        sourceVowel: "kasra", sourceTanwin: null, ...(stopped ? { stopTail: true } : {}) });
      if (!stopped) items.push({ kind: "vowel", origin, vowel: "kasra", length: "short" });
    }
  }
  if (stopped || !next) return { items };
  const counts = params.maddBeforeChangedHamza ?? 4;
  if (selected === "tashil" && ((counts !== 2 && counts !== 4) || params.maddMunfasil === 4 && counts === 2)) throw new RangeError("Unsupported Qālūn changed-hamzah length");
  return { items, pair: { first: origin, second: { word: next.word, letter: next.letter, range: next.range },
    selected, options: ["ibdal-idgham", "tashil"], poemLines: [204, 205], description: selected === "tashil" ? "softened first hamzah" : "first hamzah replaced by wāw and merged",
    ...(selected === "tashil" ? { precedingMadd: { origin, end: origin.range[1], nextBase: HAMZA, rule: "madd-muttasil" as const,
      selected: counts, options: params.maddMunfasil === 4 ? [4] : [2, 4] } } : {}) } };
}
