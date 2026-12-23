import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("Warsh stops on feminine endings", () => {
  it("reads the written closed tāʾ as hāʾ at a stop", () => {
    for (const text of ["رَحْمَةٖ", "نِعْمَةٖ", "بَقِيَّةٖ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-marbuta" && a.confidence === "certain")).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "waqf-ta-marbuta")).toBe(false);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "both" }).find((a) => a.rule === "waqf-ta-marbuta")?.appliesIn).toBe("waqf");
    }
    expect(annotate("بَيْتٖ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-marbuta")).toBe(false); // Ordinary tāʾ is not tāʾ marbūṭah.
    const prayer = annotate("صَلَاةٗ", { riwayah: WARSH_AZRAQ, mode: "stop" });
    expect(prayer.some((a) => a.rule === "madd-arid-lissukun")).toBe(true); // Tanwīn fatḥ on tāʾ marbūṭah ends in sākin hāʾ, not ʿiwaḍ.
    expect(prayer.some((a) => a.rule === "madd-iwad")).toBe(false);
  });
  it("retains the listed open tāʾs at a stop", () => {
    for (const text of ["رَحْمَتَ", "نِعْمَتَ", "بَقِيَّتُ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha" && a.citation.lines.includes(376))).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
    }
    expect(annotate("قَالَتْ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false); // Verb ending, not a listed feminine noun.
    expect(annotate("أَنْعَمْتَ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false); // Verb anʿamta is not the noun niʿmat.
    expect(annotate("لَّعَنَتُ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false); // Verb laʿanat is not the noun laʿnat.
    for (const text of ["بَقَرَٰتٖ", "جَنَّٰتٖ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false); // Regular plural -āt is not one of the listed singular spellings.
    }
  });
  it("confirms the three constructions named by al-Wāfī on 378", () => {
    for (const text of ["رَحْمَتُ اللَّهِ", "نِعْمَتُ اللَّهِ", "بَقِيَّتُ اللَّهِ"]) {
      const ta = annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find(a => a.rule === "waqf-ta-maftuha");
      expect(ta?.confidence, text).toBe("certain");
      expect(ta?.derivation).toContain("378");
    }
  });
});
