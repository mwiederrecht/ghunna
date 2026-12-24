import { AIN, ALEF, DAL, FEH, HAH, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TAH, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { ReadingItem, SoundOrigin } from "./phonology.js";
import type { ReadingPosition } from "./reading-input.js";

type LetterName = { initial: number; vowel: Vowel; final?: number; lin?: boolean; hamzah?: boolean };
const NAMES: ReadonlyMap<number, LetterName> = new Map([
  [ALEF, { initial: LAM, vowel: "kasra", final: FEH, hamzah: true }],
  [LAM, { initial: LAM, vowel: "fatha", final: MEEM }], [MEEM, { initial: MEEM, vowel: "kasra", final: MEEM }],
  [SAD, { initial: SAD, vowel: "fatha", final: DAL }], [REH, { initial: REH, vowel: "fatha" }],
  [KAF, { initial: KAF, vowel: "fatha", final: FEH }], [HEH, { initial: HEH, vowel: "fatha" }],
  [YEH, { initial: YEH, vowel: "fatha" }], [AIN, { initial: AIN, vowel: "fatha", final: NOON, lin: true }],
  [TAH, { initial: TAH, vowel: "fatha" }], [SEEN, { initial: SEEN, vowel: "kasra", final: NOON }],
  [HAH, { initial: HAH, vowel: "fatha" }], [QAF, { initial: QAF, vowel: "fatha", final: FEH }],
  [NOON, { initial: NOON, vowel: "damma", final: NOON }],
]);

export function isOpeningLetters(positions: readonly ReadingPosition[]): boolean {
  return positions.length > 0 && positions.every((p) => NAMES.has(p.base) && !p.vowel && !p.tanwin && !p.shadda && !p.sukun && p.silent === null);
}

/** Expand letter names to their underlying phonemes. Contextual mergers are
 * an independent pass; the synthetic segments share their source origin. */
export function openingReading(positions: readonly ReadingPosition[]): ReadingItem[] {
  const result: ReadingItem[] = [];
  for (const p of positions) {
    const name = NAMES.get(p.base);
    if (!name) throw new RangeError("Unknown opening letter");
    const origin: SoundOrigin = { word: p.word, letter: p.letter, range: p.range };
    if (name.hamzah) {
      result.push({ kind: "hamzah", origin, state: "realized", vowel: "fatha" });
      result.push({ kind: "vowel", origin, vowel: "fatha", length: "short", opening: true });
    }
    result.push({ kind: "consonant", origin, base: name.initial, geminated: false, article: false, sakin: false, opening: true });
    result.push({ kind: "vowel", origin, vowel: name.vowel, length: "short", opening: true });
    if (name.lin) result.push({ kind: "consonant", origin, base: YEH, geminated: false, article: false, sakin: true, opening: true });
    else if (!name.hamzah) result.push({ kind: "vowel", origin, vowel: name.vowel, length: "long", opening: true });
    if (name.final) result.push({ kind: "consonant", origin, base: name.final, geminated: false, article: false, sakin: true, opening: true });
  }
  return result;
}
