import type { Word } from "../../tokenizer.js";
import { alignWords } from "../common/word-alignment.js";

/** A word keeps its original reference even when an entire surah is aligned. */
export interface ReferencedWord {
  readonly surah: number;
  readonly ayah: number;
  readonly index: number;
  readonly word: Word;
}
export type AlignmentRow =
  | { kind: "match"; target: ReferencedWord; source: ReferencedWord; strength: "exact" | "weak" }
  | { kind: "target-only"; target: ReferencedWord }
  | { kind: "source-only"; source: ReferencedWord };

/** Align one whole surah, preserving every word. Unmatched and weak matches
 * are evidence requiring review, not explanations of variant readings.
 * The shared matcher’s “exact” means equal skeletal keys, not equal vowels,
 * spelling, pronunciation, or a verified lexical correspondence. */
export function alignmentLedger(target: readonly ReferencedWord[], source: readonly ReferencedWord[]): AlignmentRow[] {
  const surah = target[0]?.surah ?? source[0]?.surah;
  if (target.some(w => w.surah !== surah) || source.some(w => w.surah !== surah))
    throw new RangeError("align one surah at a time");
  if (!target.length) return source.map(word => ({ kind: "source-only", source: word }));
  if (!source.length) return target.map(word => ({ kind: "target-only", target: word }));
  const matches = alignWords(target.map(w => w.word), source.map(w => w.word));
  const rows: AlignmentRow[] = [];
  let sourceIndex = 0;
  for (let targetIndex = 0; targetIndex < target.length; targetIndex++) {
    const word = target[targetIndex]!;
    const match = matches[targetIndex];
    if (!match) { rows.push({ kind: "target-only", target: word }); continue; }
    if (match.sourceIndex < sourceIndex || match.sourceIndex >= source.length) throw new Error("invalid alignment order");
    while (sourceIndex < match.sourceIndex) rows.push({ kind: "source-only", source: source[sourceIndex++]! });
    rows.push({ kind: "match", target: word, source: source[sourceIndex++]!, strength: match.strength });
  }
  while (sourceIndex < source.length) rows.push({ kind: "source-only", source: source[sourceIndex++]! });
  return rows;
}

export interface MatchedWord {
  readonly word: ReferencedWord;
  readonly strength: "exact" | "weak";
}
export interface ThreeWayAlignment {
  readonly pivot: readonly { word: ReferencedWord; susi: MatchedWord | null; hafs: MatchedWord | null }[];
  readonly susiOnly: readonly ReferencedWord[];
  readonly hafsOnly: readonly ReferencedWord[];
}

/** Two pairwise alignments using Dūrī as the pivot. Words without a match to
 * the pivot remain explicitly unpaired; this does not infer that unpaired
 * words from the other editions correspond to one another. */
export function alignThreeEditions(duri: readonly ReferencedWord[], susi: readonly ReferencedWord[], hafs: readonly ReferencedWord[]): ThreeWayAlignment {
  const surah = duri[0]?.surah ?? susi[0]?.surah ?? hafs[0]?.surah;
  if ([...duri, ...susi, ...hafs].some(word => word.surah !== surah)) throw new RangeError("align one surah at a time");
  function project(rows: readonly AlignmentRow[]): { matches: (MatchedWord | null)[]; only: ReferencedWord[] } {
    const matches: (MatchedWord | null)[] = [], only: ReferencedWord[] = [];
    for (const row of rows) {
      if (row.kind === "source-only") only.push(row.source);
      else if (row.kind === "target-only") matches.push(null);
      else matches.push({ word: row.source, strength: row.strength });
    }
    return { matches, only };
  }
  const s = project(alignmentLedger(duri, susi));
  const h = project(alignmentLedger(duri, hafs));
  return { pivot: duri.map((word, index) => ({ word, susi: s.matches[index] ?? null, hafs: h.matches[index] ?? null })), susiOnly: s.only, hafsOnly: h.only };
}
