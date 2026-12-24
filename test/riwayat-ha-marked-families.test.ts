import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("further identified possessive and object hāʾs", () => {
  it("links the suffix before a moving sound without depending on a printed link", () => {
    for (const word of ["أَمَانَتَهُ", "تُقَاتِهِ", "أَوْلِيَاءَهُ", "وَلَتَنصُرُنَّهُ", "لَتُبَيِّنُنَّهُ", "أَخْزَيْتَهُ",
      "مَوَازِينُهُ", "كَأَنَّهُ", "عِنْدَهُ", "خَلْفِهِ", "بِحَمْدِهِ", "أَلْوَانُهُ", "بِيَمِينِهِ", "رِزْقَهُ", "مَوَاضِعِهِ",
      "عِبَادَتِهِ", "ثَمَرَهُ", "صَدْرِهِ", "حَقَّهُ", "مَكَانَهُ", "جَعَلَهُ", "سَكِينَتَهُ"]) {
      const text = `${word} كِتَابٌ`, verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah"), word).toBe(!("stopAt" in boundary));
      }
    }
    const text = "أَمَانَتَهَا كِتَابٌ", verse = tokenize(text);
    const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah")).toBe(false);
  });
});
