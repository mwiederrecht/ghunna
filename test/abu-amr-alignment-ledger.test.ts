import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";

function words(text: string, ayah: number): ReferencedWord[] {
  return tokenize(text).words.map((word, index) => ({ surah: 1, ayah, index, word }));
}
describe("Abu Amr alignment evidence ledger", () => {
  it("preserves references when verse boundaries do not coincide", () => {
    const target = [...words("قَالَ", 1), ...words("رَبُّنَا", 2)];
    const source = words("قَالَ رَبُّنَا", 1);
    const rows = alignmentLedger(target, source);
    expect(rows.map(row => row.kind)).toEqual(["match", "match"]);
    const second = rows[1];
    expect(second?.kind === "match" && [second.target.ayah, second.source.ayah]).toEqual([2, 1]);
  });
  it("retains both sides of unmatched words instead of claiming a match", () => {
    const target = words("قَالَ كِتَابٌ رَبُّنَا", 1);
    const source = words("قَالَ مَلَكٌ رَبُّنَا", 1);
    const rows = alignmentLedger(target, source);
    expect(rows.filter(row => row.kind !== "source-only")).toHaveLength(target.length);
    expect(rows.filter(row => row.kind !== "target-only")).toHaveLength(source.length);
    expect(rows.some(row => row.kind === "target-only")).toBe(true);
    expect(rows.some(row => row.kind === "source-only")).toBe(true);
    expect(() => alignmentLedger(target, [{ ...source[0]!, surah: 2 }])).toThrow(RangeError);
  });
});
