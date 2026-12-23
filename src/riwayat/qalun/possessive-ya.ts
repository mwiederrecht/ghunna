import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAD, DAGGER_ALIF, DAL, FEH, HAH, HAMZA, HAMZA_FAMILY, HEH, JEEM, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, WAW, YEH, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";

type Stem = { readonly bases: readonly number[]; readonly next: "fatha" | "kasra" | "damma"; readonly lines: readonly number[]; readonly doubled?: readonly number[] };
/** Sourced lexical instances of Nāfiʿ's open possessive yāʾ. These are
 * independent word families, not a decision from a printed outcome mark. */
const STEMS: readonly Stem[] = [
  { bases: [AIN, THAL, ALEF, BEH], next: "damma", lines: [405, 406] },
  { bases: [AIN, NOON], next: "kasra", lines: [400], doubled: [1] },
  { bases: [NOON, SAD, HAH], next: "kasra", lines: [400] },
  { bases: [TEH, WAW, FEH, YEH, QAF], next: "kasra", lines: [400] },
  { bases: [HAH, ZAIN, NOON], next: "kasra", lines: [400] },
  { bases: [BEH, NOON, ALEF, TEH], next: "kasra", lines: [400] },
  { bases: [LAM, AIN, NOON, TEH], next: "kasra", lines: [400] },
  { bases: [REH, SEEN, LAM], next: "kasra", lines: [400] },
  { bases: [BEH, AIN, DAL], next: "kasra", lines: [400] },
  { bases: [ALEF_HAMZA_ABOVE, MEEM, REH], next: "kasra", lines: [400] },
  { bases: [SEEN, TEH, JEEM, DAL, NOON], next: "kasra", lines: [400] },
  { bases: [AIN, BEH, ALEF, DAL], next: "kasra", lines: [400] },
  { bases: [REH, ALEF_HAMZA_ABOVE, SEEN], next: "kasra", lines: [400] },
  { bases: [ALEF_HAMZA_ABOVE, BEH], next: "kasra", lines: [400] },
  { bases: [DAL, AIN, ALEF, HAMZA], next: "kasra", lines: [400] },
  { bases: [DAD, YEH, FEH], next: "fatha", lines: [393, 399] },
  { bases: [FEH, TAH, REH, NOON], next: "fatha", lines: [393, 399] },
  { bases: [SEEN, BEH, YEH, LAM], next: "fatha", lines: [393, 399] },
  { bases: [ALEF_HAMZA_ABOVE, REH, HEH, TAH], next: "fatha", lines: [393, 399] },
  { bases: [SHEEN, QAF, ALEF, QAF], next: "fatha", lines: [390, 391] },
  { bases: [AIN, BEH, ALEF, DAL], next: "fatha", lines: [390, 391] },
  { bases: [DAL, WAW, NOON], next: "fatha", lines: [393, 399] },
  { bases: [HAH, SHEEN, REH, TEH, NOON], next: "fatha", lines: [393, 399] },
  { bases: [YEH, BEH, LAM, WAW, NOON], next: "fatha", lines: [393, 399] },
  { bases: [AIN, NOON, DAL], next: "fatha", lines: [393, 399] },
  { bases: [TEH, HAH, TEH], next: "fatha", lines: [393, 399] },
  { bases: [ALEF_HAMZA_ABOVE, BEH], next: "fatha", lines: [390, 391] },
  { bases: [LAM, DAGGER_ALIF, KAF, NOON], next: "fatha", lines: [393, 399], doubled: [3] },
  { bases: [REH, BEH], next: "fatha", lines: [390, 391], doubled: [1] },
];

export function qalunPossessiveYah(word: readonly ReadingPosition[], source: Word, next: Word | undefined): { index: number; lines: readonly number[] } | undefined {
  const last = word.length - 1, original = source.letters[last], following = next?.letters[0];
  if (word.length !== source.letters.length || !original || !following || !HAMZA_FAMILY.has(following.base) || !following.vowel ||
      ![YEH, ALEF_MAKSURA].includes(word[last]?.base ?? -1) || word[last]?.vowel !== "fatha" ||
      ![YEH, ALEF_MAKSURA].includes(original.base) || original.vowel || source.letters[last - 1]?.vowel !== "kasra") return undefined;
  const offsets = [0];
  if (word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha") offsets.push(1);
  for (const offset of [...offsets])
    if ((word[offset]?.base === BEH || word[offset]?.base === LAM) && word[offset]?.vowel === "kasra") offsets.push(offset + 1);
  const entry = offsets.map((offset) => word.slice(offset, last)).flatMap((stem) => STEMS.filter((candidate) =>
    candidate.next === following.vowel && candidate.bases.length === stem.length &&
    candidate.bases.every((base, i) => stem[i]?.base === base && (!candidate.doubled?.includes(i) || stem[i]?.shadda))))[0];
  return entry ? { index: last, lines: entry.lines } : undefined;
}
