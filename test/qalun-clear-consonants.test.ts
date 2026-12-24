import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { clearConsonantRules } from "../src/riwayat/common/clear-consonants.js";
import { qalunClearConsonants } from "../src/riwayat/qalun/clear-consonants.js";

describe("Qālūn's clear consonants where another reader merges", () => {
  it("labels sourced particles, jussive rāʾ and feminine tāʾ only across connection", () => {
    for (const text of ["قَدْ سَمِعَ", "وَلَقَدْ جَاءَ", "إِذْ جَعَلْنَا", "بَلْ تَأْتِيهِمْ", "نَغْفِرْ لَكُمْ", "كَذَّبَتْ ثَمُودُ"]) {
      const verse = tokenize(text);
      const read = (stop: boolean, startFresh = false) => resolveReading(text, readingInput(verse,
        boundariesFor(verse, { ...(stop ? { stopAt: 0 } : {}), startFresh }, "continue")));
      expect(clearConsonantRules(read(false), qalunClearConsonants), text).toContainEqual(expect.objectContaining({ rule: "izhar-riwayah" }));
      expect(clearConsonantRules(read(true), qalunClearConsonants), text).toEqual([]);
      expect(clearConsonantRules(read(false, true), qalunClearConsonants), text).toHaveLength(1);
    }
    const text = "قَدَرَ سَمِعَ", verse = tokenize(text);
    expect(clearConsonantRules(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunClearConsonants)).toEqual([]);
  });
});
