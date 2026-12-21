import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

const options = { riwayah: WARSH_AZRAQ };
describe("qalqalah and the opening-letter names", () => {
  it("reports the five-letter rule for clear internal sukūn", () => {
    for (const text of ["يَقْطَعُ", "يَجْعَلُ", "يَدْخُلُ"]) {
      expect(annotate(text, options).some((a) => a.rule === "qalqalah-sughra" && a.confidence === "certain")).toBe(true);
    }
    expect(annotate("يَقُولُ", options).some((a) => a.rule === "qalqalah-sughra")).toBe(false); // The qāf is moving.
  });
  it("reports qalqalah at a stop on a consonant", () => {
    for (const text of ["أَحَدٞ", "خَلَقَ", "لَهَبٖ"]) {
      expect(annotate(text, { ...options, mode: "stop" }).some((a) => a.rule === "qalqalah-kubra" && a.confidence === "certain")).toBe(true);
      expect(annotate(text, options).some((a) => a.rule === "qalqalah-kubra")).toBe(false);
    }
  });
  it("does not mistake the written name qāf for a stopped qāf consonant", () => {
    for (const [text, surah, stopAt] of [["قَٓ وَالْقُرْءَانِ", 50, 0], ["ح۪مِٓ عَٓسِٓقَٓ كَذَٰلِكَ", 42, 1]] as const) {
      const result = annotate(text, { ...options, verseRef: { surah, ayah: 1 }, stopAt });
      expect(result.some((a) => a.rule === "qalqalah-kubra")).toBe(false); // The spoken name qāf ends in fāʾ.
    }
  });
  it("keeps a clearly pronounced sākin qalqalah consonant at a connected word boundary", () => {
    for (const text of ["قَدْ سَمِعَ", "يُرِدْ ثَوَابَ", "اِ۪رْكَبْ مَعَنَا", "وَيُعَذِّبْ مَن"]) {
      const a = annotate(text, options);
      expect(a.some((x) => x.rule === "qalqalah-sughra" && x.waqfDependent)).toBe(true);
      const stop = annotate(text, { ...options, stopAt: 0 });
      expect(stop.some((x) => x.rule === "qalqalah-sughra" && x.waqfDependent)).toBe(false);
      expect(stop.some((x) => x.rule === "qalqalah-kubra")).toBe(true);
    }
    expect(annotate("قَد ظَّلَمَ", options).some((x) => x.rule === "qalqalah-sughra" && x.waqfDependent)).toBe(false); // Warsh merges the dāl into ẓāʾ.
  });
});
