import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("more independently identified hāʾ suffixes", () => {
  it("derives ṣilah from moving sounds and drops it at a stop", () => {
    for (const word of ["بَعْضَهُ", "رِضْوَانَهُ", "ظَلَمَهُ", "أُعَذِّبُهُ", "يُضِلُّهُ", "نَتَّخِذَهُ", "رَاوَدْتُهُ",
      "فَأَتْبَعَهُ", "يَلْقَوْنَهُ", "لِصَاحِبِهِ", "نُورَهُ", "بِكَلِمَاتِهِ", "لِيُظْهِرَهُ", "عَذَابُهُ", "جَزَاؤُهُ",
      "لَعَلَّهُ", "شِيعَتِهِ", "كُفْرُهُ", "لَعَنَهُ", "سَعَتِهِ", "مَوْتِهِ", "أَنْزَلَهُ", "فَقَتَلَهُ", "ظُلْمِهِ", "نَبَاتُهُ", "ضَرَّهُ", "خَلَقْتَهُ"]) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah"), word).toBe(!("stopAt" in boundary));
      }
    }
    const verse = tokenize("أَعْمَالَهَا كِتَابٌ"), reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah")).toBe(false);
  });
});
