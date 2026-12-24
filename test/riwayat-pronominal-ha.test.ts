import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { QALUN } from "../src/riwayah.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";
import { annotateShared } from "../src/riwayat/common/core.js";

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
  it("keeps the same sounds with or without the printed ṣilah character", () => {
    const signature = (text: string, stop: boolean) => read(text, stop).items.flatMap((item) => {
      if (item.kind === "omitted") return [];
      return ["origin" in item ? { ...item, origin: undefined } : item];
    });
    for (const [marked, plain] of [["لَهُۥ كِتَابٌ", "لَهُ كِتَابٌ"], ["بِهِۦ كِتَابٌ", "بِهِ كِتَابٌ"],
      ["إِنَّهُۥ كِتَابٌ", "إِنَّهُ كِتَابٌ"]] as const)
      for (const stop of [false, true]) expect(signature(marked, stop)).toEqual(signature(plain, stop));
  });
  it("identifies common possessed noun stems without consulting the printed link", () => {
    for (const text of ["رَبِّهِ كِتَابٌ", "مِثْلِهِ كِتَابٌ", "قَوْمِهِ كِتَابٌ", "بَعْدِهِ كِتَابٌ", "حَوْلَهُ كِتَابٌ", "وَرَحْمَتُهُ كِتَابٌ",
      "فَضْلِهِ كِتَابٌ", "عِبَادِهِ كِتَابٌ", "زَوْجِهِ كِتَابٌ", "نَزَّلَهُ كِتَابٌ", "نَبَذَهُ كِتَابٌ"]) {
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, haKinayah: "sila" }));
      expect(read(text, true).items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
    }
  });
  it("derives shared madd causes from the linked sound with or without its printed mark", () => {
    for (const [marked, plain] of [["لَهُۥ كِتَابٌ", "لَهُ كِتَابٌ"], ["بِهِۦ كِتَابٌ", "بِهِ كِتَابٌ"],
      ["لَهُۥٓ أَجْرٌ", "لَهُ أَجْرٌ"]] as const) {
      const rules = (text: string, stop = false) => annotateShared(tokenize(text), stop ? { stopAt: 0 } : {})
        .filter((a) => a.rule.startsWith("madd-") && a.range[0] < 6).map((a) => [a.rule, a.counts]);
      expect(rules(marked)).toEqual(rules(plain));
      expect(rules(marked, true)).toEqual(rules(plain, true));
    }
  });
  it("preserves Ḥafṣ's special link in fīhi muhānan", () => {
    const firstWordMadds = (text: string, stop = false) => {
      const verse = tokenize(text);
      return annotateShared(verse, stop ? { stopAt: 0 } : {}).filter((item) => item.rule === "madd-tabii" && item.range[0] < verse.words[0]!.end);
    };
    for (const text of ["فِيهِ مُهَانًا", "فِيهِۦ مُهَانًا"]) {
      expect(firstWordMadds(text)).toHaveLength(2);
      expect(firstWordMadds(text, true)).toHaveLength(0);
    }
    expect(firstWordMadds("فِيهِ رَيْبٌ")).toHaveLength(1);
  });
});
