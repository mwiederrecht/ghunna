import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("naql before the ulāʾika demonstrative", () => {
  it("derives a deleted hamzah without its rounded-zero hint", () => {
    for (const text of ["كُفَّارٌ ا۟وْلَٰٓئِكَ", "قَلِيلاً ا۟وْلَٰٓئِكَ", "بَلُ ا۟وْلَٰٓئِكَ"]) {
      for (const input of [text, text.replace("۟", "")]) {
        const a = annotate(input, { riwayah: WARSH_AZRAQ });
        expect(a.some((x) => x.rule === "silent" && x.citation.lines.includes(226))).toBe(true);
        expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
      }
    }
    expect(annotate("أَوْلِيَآءُ اوْلَٰٓئِكَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "silent" && x.citation.lines.includes(226))).toBe(false); // preceding hamzah has an original vowel
    expect(annotate("كُفَّارٌ ا۟وْلَٰٓئِكَ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "silent" && x.citation.lines.includes(226))).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds three corpus examples", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 160], [3, 76], [24, 48]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "silent" && x.citation.lines.includes(226))).toBe(true);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("identifies additional qaṭʿ forms from independent lexical candidates", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 183], [3, 110], [5, 5]] as const) {
      const result = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      expect(result.annotations.some((x) => x.rule === "silent" && x.confidence === "flagged" && x.citation.lines.includes(226))).toBe(true);
      expect(annotate(result.text.replace(/۟/gu, ""), { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "silent" && x.confidence === "flagged")).toBe(true);
    }
  });
  it("infers further naql pairs from independently sourced word forms", () => {
    for (const text of ["وَقَدُ ا۟خْرِجْنَا", "اَوُ ا۟نث۪ىٰ", "فَـَٔاتَتُ ا۟كْلَهَا"]) {
      for (const input of [text, text.replace(/۟/gu, "")]) {
        expect(annotate(input, { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql" && x.confidence === "flagged")).toBe(true);
        expect(annotate(input, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "naql")).toBe(false);
      }
    }
    expect(annotate("قَالَ ا۟خْر۪ىٰ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql")).toBe(false); // A moving final lām is not an eligible source.
  });
});
