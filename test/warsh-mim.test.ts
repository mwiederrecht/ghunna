import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("mīm sākinah in KFGQPC text", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("conceals mīm before bāʾ", () => {
    for (const text of ["هُم بِهِۦ", "عَلَيْهِم بِمَا", "تَرْمِيهِم بِحِجَارَةٖ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ikhfa-shafawi")).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "ikhfa-shafawi")).toBe(false);
    }
    expect(annotate("هُم مَّعَهُمْ", opts).some((a) => a.rule === "ikhfa-shafawi")).toBe(false); // mīm before mīm merges instead
  });
  it("pronounces mīm clearly before other consonants", () => {
    for (const text of ["هُمْ فِيهَا", "أَمْسَىٰ", "لَكُمْ دِينُكُمْ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-shafawi")).toBe(true);
    }
    expect(annotate("هُم بِهِۦ", opts).some((a) => a.rule === "izhar-shafawi")).toBe(false); // bāʾ has its own rule
  });
});
