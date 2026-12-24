import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared lām of the divine name", () => {
  it("uses the immediately governing vowel", () => {
    for (const [text, rule] of [["بِٱللَّهِ", "lam-jalalah-tarqiq"], ["وَٱللَّهِ", "lam-jalalah-tafkhim"], ["لِلَّهِ", "lam-jalalah-tarqiq"]] as const) {
      const actual = annotateShared(tokenize(text)).filter((a) => a.rule === rule);
      expect(actual).toHaveLength(1);
      expect(actual[0]?.range).toEqual(annotate(text).find((a) => a.rule === rule)?.range);
    }
  });
  it("changes the governing vowel across a stop and a fresh start", () => {
    const text = "بِسْمِ ٱللَّهِ";
    expect(annotateShared(tokenize(text)).some((a) => a.rule === "lam-jalalah-tarqiq")).toBe(true);
    expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    expect(annotateShared(tokenize("ٱللَّهُ"), { startFresh: true }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    expect(annotateShared(tokenize("عَلِيمٌ ٱللَّهُ")).some((a) => a.rule === "lam-jalalah-tarqiq")).toBe(true);
    // Al-Wāfī on Shāṭibiyyah 363–364 explicitly gives afī llāhi as light.
    expect(annotateShared(tokenize("فِى ٱللَّهِ")).some((a) => a.rule === "lam-jalalah-tarqiq")).toBe(true);
  });
  it("does not classify the word for diversion as the divine name", () => {
    expect(annotateShared(tokenize("ٱللَّهْوِ")).some((a) => a.rule.startsWith("lam-jalalah-"))).toBe(false);
    expect(annotateShared(tokenize("كُلَّهَا")).some((a) => a.rule.startsWith("lam-jalalah-"))).toBe(false);
  });
  it("keeps ordinary stop options on the non-pronominal hāʾ of the Name", () => {
    expect(annotateShared(tokenize("لِلَّهِ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(true);
    expect(annotateShared(tokenize("لِلَّهِ"), { mode: "stop" }).some((a) => a.rule === "ishmam")).toBe(false);
  });
});
