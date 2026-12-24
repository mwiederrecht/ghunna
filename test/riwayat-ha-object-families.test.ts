import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("additional object and possessed noun hāʾs", () => {
  it("links independently identified suffixes between moving sounds", () => {
    for (const stem of ["بِمُزَحْزِحِهِ", "جَاوَزَهُ", "يَئُودُهُ", "بَعَثَهُ", "مَالَهُ", "وَلِيُّهُ", "بِنَصْرِهِ", "وَحْدَهُ", "حِصَادِهِ",
      "تَأْخُذُهُ", "فَأَصَابَهُ", "فَتَرَكَهُ", "حَمَلْتَهُ", "بَيْنَهُ", "ءَاخِرَهُ", "دَخَلَهُ"]) {
      const text = `${stem} كِتَابٌ`, verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        expect(haKinayahRules(reading).some((a) => a.rule === "sila-ha-kinayah"), stem).toBe(!("stopAt" in boundary));
      }
    }
    const text = "تَرَاهُ كِتَابٌ", verse = tokenize(text);
    const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
  });
});
