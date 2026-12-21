import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("naql to a final wāw al-līn", () => {
  it("derives the vowel transfer and restores the initial hamzah after a stop", () => {
    for (const text of ["خَلَوِاْ اِلَىٰ", "تَعَالَوِاْ اِلَىٰ", "يَرَوِاْ اِلَىٰ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "naql" && x.confidence === "certain" && x.citation.lines.includes(226))).toBe(true);
      expect(a.some((x) => x.rule === "silent" && x.derivation.includes("wāw al-līn"))).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "naql")).toBe(false);
    }
    expect(annotate("ءَاتَوُاْ اُ۬لزَّكَوٰةَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql")).toBe(false); // Connecting article, not qaṭʿ hamzah.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the actual examples in three verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 13], [3, 63], [16, 48]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "naql" && x.derivation.includes("wāw al-līn"))).toBe(true);
    }
  });
});
