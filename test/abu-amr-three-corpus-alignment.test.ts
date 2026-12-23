import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { alignThreeEditions, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
function words(text: string, ayah: number): ReferencedWord[] {
  return tokenize(text).words.map((word, index) => ({ surah: 1, ayah, index, word }));
}
describe("three-edition alignment evidence", () => {
  it("preserves every word and independently flags missing correspondences", () => {
    const duri = words("قَالَ رَبُّنَا", 1);
    const susi = [...words("قَالَ", 1), ...words("رَبُّنَا", 2)];
    const hafs = words("قَالَ كِتَابٌ رَبُّنَا", 1);
    const ledger = alignThreeEditions(duri, susi, hafs);
    expect(ledger.pivot).toHaveLength(2);
    expect(ledger.pivot.filter(row => row.susi !== null)).toHaveLength(2);
    expect(ledger.pivot[1]?.susi?.word.ayah).toBe(2);
    expect(ledger.pivot.filter(row => row.hafs !== null)).toHaveLength(2);
    expect(ledger.hafsOnly).toHaveLength(1);
    expect(ledger.susiOnly).toHaveLength(0);
  });
});
