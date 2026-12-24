import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("the vowels in sīʾa and sīʾat", () => {
  it("derives ishmām and six-count connected madd without their hints", () => {
    for (const text of ["س۬ےٓءَ", "س۬يَٓٔتْ", "سِےٓءَ"]) {
      const a = annotate(text.replace(/[۬ٓ]/gu, ""), { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "ishmam-vowel" && x.citation.lines.includes(448))).toBe(true);
      expect(a.some((x) => x.rule === "madd-muttasil" && x.counts === 6)).toBe(true);
    }
    expect(annotate("سَاءَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ishmam-vowel")).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds all three occurrences", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[11, 76], [29, 33], [67, 28]] as const) {
      const anns = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations;
      expect(anns.some((x) => x.rule === "ishmam-vowel")).toBe(true);
      expect(anns.some((x) => x.rule === "madd-muttasil" && x.counts === 6)).toBe(true);
    }
  });
});
