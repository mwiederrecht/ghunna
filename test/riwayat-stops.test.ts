import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";

describe("shared stop treatments", () => {
  it("retains rawm and ishmām options on ḍammah endings", () => {
    for (const text of ["نَعْبُدُ", "نَسْتَعِينُ", "حَكِيمٌ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
      expect(result.some((a) => a.rule === "ishmam")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    }
    const kasra = annotateShared(tokenize("حَكِيمٍ"), { mode: "stop" });
    expect(kasra.some((a) => a.rule === "rawm")).toBe(true);
    expect(kasra.some((a) => a.rule === "ishmam")).toBe(false);
    expect(annotateShared(tokenize("نَصَرَ"), { mode: "stop" }).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
  });
  it("pronounces tāʾ marbūṭah as hāʾ at a stop", () => {
    for (const text of ["رَحْمَةً", "جَنَّةٌ", "نِعْمَةِ"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" }).some((a) => a.rule === "waqf-ta-marbuta")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "waqf-ta-marbuta")).toBe(false);
    }
  });
  it("identifies the sourced open-tāʾ feminine words without misclassifying a verb", () => {
    for (const text of ["رَحْمَتَ", "نِعْمَتَ", "بَقِيَّتُ"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "waqf-ta-maftuha",
        citation: { text: "shatibiyyah", lines: [376, 378] } }));
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
    }
    expect(annotateShared(tokenize("أَنْعَمْتَ"), { mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
  });
  it("retains the same stop options on a final hamzah", () => {
    for (const text of ["شَآءُ", "بَرِيٓءٌ", "ٱلسَّمَآءِ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
    }
    expect(annotateShared(tokenize("شَآءَ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false);
  });
  it("permits stop vowels on hāʾ where the restricted approach permits them", () => {
    for (const text of ["أَنَّهُ", "مِنْهُ", "وَجْهُ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
      expect(result.some((a) => a.rule === "ishmam")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    }
    expect(annotateShared(tokenize("هَٰذِهِ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(true);
    expect(annotateShared(tokenize("فِيهِ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false);
  });
  it("preserves a partial vowel on the selected rawm reading", () => {
    const rawm = { ...HAFS_SHATIBIYYAH, stopVowel: "rawm" as const };
    const flowing = annotateShared(tokenize("بِرُّ"), { mode: "stop", riwayah: rawm });
    expect(flowing.some((a) => a.rule === "ra-tafkhim")).toBe(true);
    expect(annotateShared(tokenize("يَقُولُ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
    expect(annotateShared(tokenize("قَالَ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-arid-lissukun")).toBe(true);
    expect(annotateShared(tokenize("بَيْتٍ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-lin")).toBe(false);
  });
});
