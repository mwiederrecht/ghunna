import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";

describe("article sounds without printed outcome marks", () => {
  it("derives solar assimilation and the doubled consonant independently of shaddah", () => {
    for (const text of ["ٱلشَمْسُ", "ٱلنَاسُ", "ٱلرَحِيمُ"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "sun-article-lam", mergedInto: expect.objectContaining({ letter: 2 }) }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", geminated: true,
          mergedFrom: [expect.objectContaining({ letter: 1 })] }));
        const prepared = withMergerPartners(reading, HAFS_MERGER_PAIRS);
        expect(prepared.items).toContainEqual(expect.objectContaining({ kind: "consonant", geminated: true,
          mergedFrom: [expect.objectContaining({ letter: 1 })] }));
        expect(annotateShared(verse, boundary).some((item) => item.rule === "lam-shamsiyyah")).toBe(true);
      }
    }
    expect(annotateShared(tokenize("شَمْسٌ")).some((item) => item.rule === "lam-shamsiyyah")).toBe(false);
  });
  it("derives the lunar lām without the printed sukūn", () => {
    for (const text of ["ٱلقَمَرُ", "ٱلكِتَابُ", "ٱلفَجْرُ"])
      expect(annotateShared(tokenize(text), { startFresh: true }).some((item) => item.rule === "lam-qamariyyah")).toBe(true);
    expect(annotateShared(tokenize("قَمَرٌ")).some((item) => item.rule === "lam-qamariyyah")).toBe(false);
  });
});
