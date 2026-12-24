import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("identified verbal-object and noun hāʾs", () => {
  it("links these suffixes only before a moving sound", () => {
    for (const word of ["تَحْمِلُهُ", "كُرْسِيُّهُ", "فَأَمَاتَهُ", "يَتَخَبَّطُهُ", "يُؤْتِيَهُ", "تَأْكُلُهُ", "يَأْكُلَهُ", "أَكَلَهُ",
      "لَعَلِمَهُ", "رَفَعَهُ", "تُدْرِكُهُ", "أَخْرَجَهُ", "أَدْرَكَهُ", "لِفِتْيَتِهِ", "لِأَنْعُمِهِ", "فَلْيُلْقِهِ", "يَنْصُرَهُ", "يَنَالَهُ", "لَيَنصُرَنَّهُ", "يَحْسِبُهُ"]) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah"), word).toBe(!("stopAt" in boundary));
      }
    }
    const verse = tokenize("تَحْمِلُهَا كِتَابٌ"), reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah")).toBe(false);
  });
});
