import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared basic rāʾ", () => {
  it("derives weight from an explicit vowel", () => {
    for (const [text, rule] of [["رَ", "ra-tafkhim"], ["رُ", "ra-tafkhim"], ["رِ", "ra-tarqiq"]] as const)
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
  });
  it("uses the preceding vowel and the following heavy consonant for sākin rāʾ", () => {
    for (const [text, rule] of [["فِرْعَوْنَ", "ra-tarqiq"], ["قِرْطَاسٍ", "ra-tafkhim"], ["مَرْيَمَ", "ra-tafkhim"]] as const)
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
  });
  it("changes the ruling at a stop and recognizes the inclined lexical vowel", () => {
    expect(annotateShared(tokenize("خَبِيرُ"), { mode: "stop" }).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    expect(annotateShared(tokenize("مَجْر۪ىٰهَا")).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    expect(annotateShared(tokenize("دَ")).some((a) => a.rule === "ra-tafkhim" || a.rule === "ra-tarqiq")).toBe(false);
  });
});
