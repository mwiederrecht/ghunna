import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared consonant mergers and qalqalah", () => {
  it("classifies same and neighboring consonant mergers", () => {
    for (const [text, rule] of [["قَدْ تَّبَيَّنَ", "idgham-mutajanisayn"], ["قُلْ رَبِّ", "idgham-mutaqaribayn"], ["اذْهَب بِّهِ", "idgham-mithlayn"]] as const) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
      expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("pronounces unmerged qalqalah and suppresses its small form at a merger", () => {
    for (const text of ["أَجْرٌ", "يَطْبَعُ", "يَقْطَعُ"]) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === "qalqalah-sughra")).toEqual(annotate(text).filter((a) => a.rule === "qalqalah-sughra"));
    }
    expect(annotateShared(tokenize("قَدْ تَّبَيَّنَ")).some((a) => a.rule === "qalqalah-sughra")).toBe(false);
    expect(annotateShared(tokenize("خَلَقَ"), { mode: "stop" }).some((a) => a.rule === "qalqalah-kubra")).toBe(true);
  });
  it("does not merge a final līn wāw into a following wāw", () => {
    expect(annotateShared(tokenize("عَصَوا۟ وَّكَانُوا۟")).some((a) => a.rule === "idgham-mithlayn")).toBe(false);
    expect(annotateShared(tokenize("بِأَييِّكُمُ")).some((a) => a.rule === "idgham-mithlayn")).toBe(true);
  });
});
