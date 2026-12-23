import { expect, it } from "vitest";
import type { Letter, Word } from "../src/tokenizer.js";
import type { AlignmentRow, ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
import { segmentationCandidates } from "../src/riwayat/abu-amr/segmentation-candidates.js";

const word = (text: string, index: number): ReferencedWord => {
  const letters: Letter[] = [...text].map((char, start) => ({ base: char.codePointAt(0)!, start, end: start + 1,
    vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] }));
  const value: Word = { letters, index, start: 0, end: letters.length };
  return { surah: 1, ayah: 1, index, word: value };
};
it("finds one-to-many candidates without deleting or certifying any row", () => {
  const rows: AlignmentRow[] = [
    { kind: "source-only", source: word("a", 0) },
    { kind: "match", strength: "weak", target: word("abc", 0), source: word("bc", 1) },
    { kind: "match", strength: "exact", target: word("x", 1), source: word("x", 2) },
  ];
  const found = segmentationCandidates(rows);
  expect(found).toHaveLength(1);
  expect(found[0]).toMatchObject({ rowStart: 0, rowEnd: 2, overlap: "unique" });
  expect(found[0]!.target).toHaveLength(1);
  expect(found[0]!.source).toHaveLength(2);
  expect(rows).toHaveLength(3);
});
it("does not cross exact anchors or match different concatenations", () => {
  const rows: AlignmentRow[] = [
    { kind: "target-only", target: word("ab", 0) },
    { kind: "match", strength: "exact", target: word("c", 1), source: word("c", 0) },
    { kind: "source-only", source: word("ab", 1) },
  ];
  expect(segmentationCandidates(rows)).toEqual([]);
  expect(() => segmentationCandidates(rows, 1)).toThrow();
});
