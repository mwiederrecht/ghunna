import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const opts = { riwayah: WARSH_AZRAQ };
describe("lexically inferred tanwīn before bāʾ", () => {
  it("derives the same candidate with or without the small mīm", () => {
    for (const text of ["اَلِيمُۢ بِمَا", "اَلِيمُ بِمَا"]) {
      const a = annotate(text, opts).find((ann) => ann.rule === "iqlab")!;
      expect(a.confidence).toBe("flagged");
      expect(a.citation.lines).toEqual([290]);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((ann) => ann.rule === "iqlab")).toBe(false);
    }
  });
  it("does not confuse the definite sea with the adjective alīm", () => {
    expect(annotate("اُ۬لْيَمُّ بِالسَّاحِلِ", opts).some((a) => a.rule === "iqlab")).toBe(false);
  });
  it("records the unmarked jadalan site for review", () => {
    expect(annotate("جَدَلاَۖ بَلْ", opts).some((a) => a.rule === "iqlab" && a.confidence === "flagged")).toBe(true);
  });
  it("recognizes sourced Warsh variants with tanwīn before bāʾ", () => {
    for (const [text, line] of [["نُشُراَۢ بَيْنَ", 688], ["طَٰٓئِراَۢ بِإِذْنِے", 558], ["مَّوَدَّةَۢ بَيْنَكُمْ", 953], ["بِيسِۢ بِمَا", 704], ["مُّصِيبَةِۢ بِمَا", 1019]] as const) {
      const a = annotate(text, opts).find((ann) => ann.rule === "iqlab")!;
      expect(a.confidence).toBe("certain");
      expect(a.citation.lines).toContain(line);
      expect(annotate(text.replace(/ۢ/gu, ""), opts).some((ann) => ann.rule === "iqlab" && ann.confidence === "certain")).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((ann) => ann.rule === "iqlab")).toBe(false);
    }
    expect(annotate("نُشُراَ قَالَ", opts).some((a) => a.rule === "iqlab")).toBe(false); // qāf is not bāʾ.
  });
  it.skipIf(!existsSync(path))("confirms three candidates against the aligned source", () => {
    const rows = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const ayah of [9, 17, 18]) {
      expect(annotateVerse(2, ayah, { ...opts, corpus }).annotations.some((a) => a.rule === "iqlab" && a.confidence === "certain")).toBe(true);
    }
  });
});
