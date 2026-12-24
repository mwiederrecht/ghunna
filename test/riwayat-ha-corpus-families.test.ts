import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("further corpus-attested hāʾ suffix families", () => {
  it("derives ṣilah independently and suppresses it at a stop", () => {
    for (const word of ["تَكْتُمُونَهُ", "وَوَرِثَهُ", "حُدُودَهُ", "أَتَأْخُذُونَهُ", "تَأْخُذُونَهُ", "يَسْتَنْبِطُونَهُ", "بَيْتِهِ",
      "يَكْسِبُهُ", "وَأَحِبَّاؤُهُ", "لِيُرِيَهُ", "فِتْنَتَهُ", "وَيُحِبُّونَهُ", "وَيَسْتَغْفِرُونَهُ", "فَكَفَّارَتُهُ", "تَنَالُهُ", "يَخَافُهُ",
      "وَطَعَامُهُ", "قُلْتُهُ", "عَلِمْتَهُ", "رَحِمَهُ", "تَدْعُونَهُ", "يَدْعُونَهُ", "وَحَاجَّهُ", "تَجْعَلُونَهُ", "يَنْعِهِ"]) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah"), word).toBe(!("stopAt" in boundary));
      }
    }
    const verse = tokenize("بَيْتَهَا كِتَابٌ"), reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah")).toBe(false);
  });
});
