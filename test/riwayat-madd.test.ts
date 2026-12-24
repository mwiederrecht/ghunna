import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared madd causes", () => {
  it("derives natural, connected and separate madd with parameter lengths", () => {
    for (const [text, rule, counts] of [["قَالَ", "madd-tabii", 2], ["جَآءَ", "madd-muttasil", 4], ["يَا أَيُّهَا", "madd-munfasil", 4]] as const)
      expect(annotateShared(tokenize(text))).toContainEqual(expect.objectContaining({ rule, counts }));
  });
  it("treats joined vocative and deictic particles as separate for madd", () => {
    for (const text of ["يَٰٓأَيُّهَا", "هَٰٓؤُلَآءِ", "وَيَٰٓـَٔادَمُ"]) {
      const result = annotateShared(tokenize(text));
      expect(result).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 4 }));
    }
    expect(annotateShared(tokenize("جَآءَ")).some((a) => a.rule === "madd-munfasil")).toBe(false);
  });
  it("upgrades a final consonant to ʿāriḍ without displacing a stronger hamzah", () => {
    expect(annotateShared(tokenize("قَالَ"), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "madd-arid-lissukun" }));
    const stopped = annotateShared(tokenize("جَآءَ"), { mode: "stop" });
    expect(stopped).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
    expect(stopped.some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
  });
  it("does not connect separated madd across a stop", () => {
    const result = annotateShared(tokenize("يَا أَيُّهَا"), { stopAt: 0 });
    expect(result.some((a) => a.rule === "madd-munfasil")).toBe(false);
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-tabii", counts: 2 }));
  });
  it("replaces fatḥ tanwīn at a stop, except on tāʾ marbūṭah", () => {
    for (const text of ["عَلِيمًا", "هُدًى", "كِتَابًا"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "madd-iwad", counts: 2 }));
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "madd-iwad")).toBe(false);
    }
    expect(annotateShared(tokenize("رَحْمَةً"), { mode: "stop" }).some((a) => a.rule === "madd-iwad")).toBe(false);
    // Ghayth al-Nafʿ on bināʾan (al-Baqarah 22): the stop has an alif after
    // the hamzah, although the spelling does not write it.
    expect(annotateShared(tokenize("إِنشَآءً"), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "madd-iwad", counts: 2 }));
  });
  it("recognizes līn before a consonant made sākin at a stop", () => {
    for (const text of ["خَوْفٍ", "بَيْتٍ", "قَوْمٍ"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "madd-lin" }));
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "madd-lin")).toBe(false);
    }
    expect(annotateShared(tokenize("فِيهِ"), { mode: "stop" }).some((a) => a.rule === "madd-lin")).toBe(false);
  });
});
