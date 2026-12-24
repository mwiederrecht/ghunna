import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("additional attested pronominal hāʾ families", () => {
  it("links the pronoun in connection, including a fresh start, and stops without a link", () => {
    const failures: string[] = [];
    for (const word of ["وَلِنُبَيِّنَهُ", "يَهْدِيَهُ", "يَطْعَمُهُ", "بَأْسُهُ", "يَطْلُبُهُ", "وَكَلَّمَهُ", "يَجُرُّهُ", "يَجِدُونَهُ",
      "وَلَكِنَّهُ", "دُبُرَهُ", "فَيَرْكُمَهُ", "خُمُسَهُ", "مَأْمَنَهُ", "يُحِلُّونَهُ", "وَيُحَرِّمُونَهُ", "وَأَيَّدَهُ", "قَبْرِهِ",
      "لِجَنْبِهِ", "أُبَدِّلَهُ", "سَيُبْطِلُهُ", "عَرْشُهُ", "يَحْبِسُهُ", "مَوْعِدُهُ", "تَضُرُّونَهُ", "نَقُصُّهُ", "أَخْذَهُ",
      "وَإِخْوَتِهِ", "دَلْوَهُ", "سُنْبُلِهِ", "رَحْلِهِ", "يَحْفَظُونَهُ", "نَسْلُكُهُ"]) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
        const actual = haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah");
        if (actual !== !("stopAt" in boundary)) failures.push(`${word}: ${JSON.stringify(boundary)}`);
      }
    }
    expect(failures).toEqual([]);
    const verse = tokenize("دُبُرَهَا كِتَابٌ"), reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading).some((item) => item.rule === "sila-ha-kinayah")).toBe(false);
  });
});
