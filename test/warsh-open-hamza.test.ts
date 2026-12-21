import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("open fāʾ-hamzah after ḍammah", () => {
  it("derives substitution in the cited lexical families without the marker", () => {
    for (const text of ["يُوَ۬اخِذُ", "اَ۬لْمُوَ۬لَّفَةِ", "مُوَ۬ذِّنٌ", "يُوَ۬يِّدُ", "يُوَ۬خَّرُ"]) {
      for (const input of [text, text.replace(/۬/gu, "")]) {
        expect(annotate(input, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "ibdal-hamzah" && a.citation.lines.includes(215))).toBe(true);
      }
    }
    expect(annotate("يُوَفِّقُ", { riwayah: WARSH_AZRAQ }).some((a) => a.citation.lines.includes(215))).toBe(false); // original wāw, different root
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds three cited families in the corpus", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[3, 13], [7, 43], [9, 60]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "ibdal-hamzah" && x.citation.lines.includes(215))).toBe(true);
    }
  });
});
