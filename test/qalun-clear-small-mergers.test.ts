import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { clearConsonantRules } from "../src/riwayat/common/clear-consonants.js";
import { qalunClearConsonants } from "../src/riwayat/qalun/clear-consonants.js";

describe("Qālūn's clear small consonant meetings", () => {
  it("names the sourced internal and cross-word forms with their boundaries", () => {
    for (const text of ["عُذْتُ بِرَبِّي", "فَنَبَذْتُهَا كِتَابٌ", "أُورِثْتُمُوهَا كِتَابٌ", "يَفْعَلْ ذَلِكَ", "نَخْسِفْ بِهِمُ"]) {
      const verse = tokenize(text), internal = !text.startsWith("يَفْعَلْ") && !text.startsWith("نَخْسِفْ");
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(clearConsonantRules(reading, qalunClearConsonants).some((item) => item.rule === "izhar-riwayah"), text).toBe(internal || !("stopAt" in boundary));
      }
    }
    const near = tokenize("أَخَذْتُ كِتَابًا"), reading = resolveReading(near.text, readingInput(near, boundariesFor(near, {}, "continue")));
    expect(clearConsonantRules(reading, qalunClearConsonants)).toEqual([]);
  });
});
