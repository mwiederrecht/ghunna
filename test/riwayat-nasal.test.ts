import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared nūn and mīm rules", () => {
  it("annotates nūn and tanwīn by the following sound", () => {
    for (const [text, rule] of [["مِنْ بَعْدِ", "iqlab"], ["مِنْ هَادٍ", "izhar-halqi"],
      ["مِنْ قَبْلِ", "ikhfa-haqiqi"], ["مِنْ رَبِّهِمْ", "idgham-bila-ghunnah"],
      ["عَلِيمٌ حَكِيمٌ", "izhar-halqi"]] as const) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
      expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("annotates the three mīm treatments without crossing a stop", () => {
    for (const [text, rule] of [["هُمْ بِهِ", "ikhfa-shafawi"], ["هُمْ مَعَ", "idgham-shafawi"], ["هُمْ فِيهَا", "izhar-shafawi"]] as const) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
      expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("does not classify a vowelled nūn as nūn sākinah", () => {
    const nasal = new Set(["iqlab", "ikhfa-haqiqi", "izhar-halqi", "idgham-bighunnah", "idgham-bila-ghunnah"]);
    expect(annotateShared(tokenize("نَ بَ")).some((a) => nasal.has(a.rule))).toBe(false);
  });
  it("emits standalone geminate ghunnah and excludes a merger target", () => {
    for (const text of ["إِنَّ", "ثُمَّ", "عَمَّ"]) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === "ghunnah-mushaddadah")).toEqual(annotate(text).filter((a) => a.rule === "ghunnah-mushaddadah"));
      expect(annotateShared(tokenize(text), { mode: "stop" }).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(true);
    }
    expect(annotateShared(tokenize("مِنْ مَّالٍ")).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
    expect(annotateShared(tokenize("مِنْ مَّالٍ"), { stopAt: 0 }).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
  });
});
