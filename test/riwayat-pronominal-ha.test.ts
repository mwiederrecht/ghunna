import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { QALUN } from "../src/riwayah.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

function read(text: string, stop = false) {
  const verse = tokenize(text);
  return withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue"))), qalunHaPolicy(QALUN));
}

describe("lexical pronominal hāʾ in common function words", () => {
  it("derives ṣilah without a printed linking sign", () => {
    for (const text of ["لَهُ كِتَابٌ", "بِهِ كِتَابٌ", "إِنَّهُ كِتَابٌ"]) {
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, haKinayah: "sila" }));
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", cause: "sila-ha" }));
      expect(read(text, true).items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
    }
  });
  it("suppresses ṣilah next to an intrinsic sākin and excludes root-final hāʾ", () => {
    for (const text of ["لَهُ ٱلْكِتَابُ", "فِيهِ كِتَابٌ", "عَنْهُ كِتَابٌ"])
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, haKinayah: "qasr" }));
    for (const text of ["وَجْهُ كَرِيمٍ", "إِلَٰهُ أَحَدٍ", "مَنَهُ كِتَابٌ", "ٱللَّهُ رَبُّنَا", "لِلَّهِ مَا", "وَٱللَّهُ سَمِيعٌ"])
      expect(read(text).items.some((item) => item.kind === "consonant" && item.haKinayah !== undefined)).toBe(false);
  });
});
