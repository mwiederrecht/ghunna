import type { Word } from "../../tokenizer.js";
import { alignWords } from "../common/word-alignment.js";

/** References are local to the edition's own verse numbering, zero-based word. */
export interface WordRef { readonly ayah: number; readonly index: number; readonly word: Word; readonly print: string; }
export interface AlignmentRow {
  readonly target?: WordRef;
  readonly source?: WordRef;
  readonly strength: "exact-skeleton" | "weak-skeleton" | "target-only" | "source-only";
  /** Print inequality is an observation, not proof of a reading difference. */
  readonly printDiffers?: boolean;
}

/** A lossless pairwise inventory of an entire surah. Gaps remain gaps: they
 * are not promoted to reading explanations. Verse boundaries are retained
 * in the references and do not constrain the match. */
export function alignmentLedger(target: readonly WordRef[], source: readonly WordRef[]): AlignmentRow[] {
  const matches = alignWords(target.map(x => x.word), source.map(x => x.word));
  const rows: AlignmentRow[] = [];
  let j = 0;
  for (let i = 0; i < target.length; i++) {
    const match = matches[i];
    if (!match) { rows.push({ target: target[i]!, strength: "target-only" }); continue; }
    if (match.sourceIndex < j) throw new Error("Non-monotonic or duplicate alignment");
    while (j < match.sourceIndex) rows.push({ source: source[j++]!, strength: "source-only" });
    const a = target[i]!, b = source[j++]!;
    rows.push({ target: a, source: b, strength: match.strength === "exact" ? "exact-skeleton" : "weak-skeleton", printDiffers: a.print !== b.print });
  }
  while (j < source.length) rows.push({ source: source[j++]!, strength: "source-only" });
  return rows;
}
