import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("natural and stop-induced madd", () => {
  it("derives two-count natural madd in three vowel contexts", () => {
    for (const text of ["قَالَ", "يَقُولُ", "قِيلَ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "madd-tabii" && a.counts === 2)).toBe(true);
    }
    expect(annotate("شَآءَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "madd-tabii")).toBe(false); // connected hamzah is stronger
  });
  it("upgrades the same forms to ʿāriḍ at a stop", () => {
    const riwayah = { ...WARSH_AZRAQ, maddArid: 4 as const };
    for (const text of ["قَالَ", "يَقُولُ", "قِيلَ"]) {
      const anns = annotate(text, { riwayah, mode: "both" });
      expect(anns.some((a) => a.rule === "madd-tabii" && a.appliesIn === "wasl")).toBe(true);
      expect(anns.some((a) => a.rule === "madd-arid-lissukun" && a.appliesIn === "waqf" && a.counts === 4)).toBe(true);
    }
    expect(annotate("شَآءَ", { riwayah, mode: "stop" }).some((a) => a.rule === "madd-arid-lissukun")).toBe(false); // connected madd remains the stronger cause
  });
  it("replaces explicit fatḥ-tanwīn with two counts at a stop", () => {
    for (const text of ["عَلِيماٗ", "كِتَٰباً", "هُدىٗ"]) {
      const anns = annotate(text, { riwayah: WARSH_AZRAQ, mode: "both" });
      expect(anns.some((a) => a.rule === "madd-iwad" && a.appliesIn === "waqf" && a.counts === 2)).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "madd-iwad")).toBe(false);
    }
    expect(annotate("رَحْمَةٗ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "madd-iwad")).toBe(false); // tāʾ marbūṭah stops as hāʾ
  });
  it("does not use stop-induced madd when the supported original kasrah is read with rawm", () => {
    const text = "اَ۬لرَّحِيمِ";
    const riwayah = { ...WARSH_AZRAQ, stopVowel: "rawm" as const };
    const anns = annotate(text, { riwayah, mode: "stop" });
    expect(anns.some((a) => a.rule === "rawm")).toBe(true);
    expect(anns.some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
    expect(anns.some((a) => a.rule === "madd-tabii" && a.counts === 2)).toBe(true);
  });
  it("retains the vowel and suppresses stop qalqalah under rawm", () => {
    const riwayah = { ...WARSH_AZRAQ, stopVowel: "rawm" as const };
    for (const text of ["أَحَدٞ", "عَزِيزٞ", "غَفُورٖ"]) {
      const anns = annotate(text, { riwayah, mode: "stop" });
      expect(anns.some((a) => a.rule === "rawm" && a.wajh?.selected === "rawm")).toBe(true);
      expect(anns.some((a) => a.rule === "qalqalah-kubra")).toBe(false);
    }
    expect(() => annotate("قُلِ", { riwayah, mode: "stop" })).toThrow(/unavailable/); // possible junction vowel
    expect(() => annotate("رَحْمَةِ", { riwayah, mode: "stop" })).toThrow(/unavailable/); // feminine hāʾ at the stop
  });
});
