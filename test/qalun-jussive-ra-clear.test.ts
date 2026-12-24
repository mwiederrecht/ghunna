import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { clearConsonantRules } from "../src/riwayat/common/clear-consonants.js";
import { qalunClearConsonants } from "../src/riwayat/qalun/clear-consonants.js";

describe("Qālūn's clear jussive rāʾ before lām", () => {
  it("includes the remaining independently identified verb families", () => {
    for (const text of ["ٱشْكُرْ لِي", "يَنْشُرْ لَكُمْ", "وَٱصْطَبِرْ لِعِبَادَتِهِ", "وَيَسِّرْ لِي"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(clearConsonantRules(reading, qalunClearConsonants).some((item) => item.rule === "izhar-riwayah"), text).toBe(!("stopAt" in boundary));
      }
    }
    const near = tokenize("قَمَرْ لِي"), reading = resolveReading(near.text, readingInput(near, boundariesFor(near, {}, "continue")));
    expect(clearConsonantRules(reading, qalunClearConsonants)).toEqual([]);
  });
});
