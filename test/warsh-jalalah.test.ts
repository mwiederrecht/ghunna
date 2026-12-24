import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("lām of the divine name", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("is light after kasrah and heavy after fatḥ or ḍamm", () => {
    for (const text of ["بِاللَّهِ", "لِلَّهِ", "بِسْمِ اِ۬للَّهِ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "lam-jalalah-tarqiq")).toBe(true);
    }
    for (const text of ["وَاللَّهُ", "رَسُولُ اُ۬للَّهِ", "قَالَ اَ۬للَّهُ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    }
    expect(annotate("بِاللَّيْلِ", opts).some((a) => a.rule.startsWith("lam-jalalah"))).toBe(false);
  });
  it("handles a fresh beginning after a stop", () => {
    expect(annotate("اَ۬للَّهُ", { ...opts, startFresh: true }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    expect(annotate("بِسْمِ اِ۬للَّهِ", { ...opts, stopAt: 0 }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
  });
});
