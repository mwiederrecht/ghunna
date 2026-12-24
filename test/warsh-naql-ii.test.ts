import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("qul ī", () => {
  it("derives the naql and the yāʾ badal while restoring the hamzah after a stop", () => {
    for (const text of ["قُلِ اِے وَرَبِّے", "قُلِ اِے", "وَقُلِ اِے"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
      expect(a.some((x) => x.rule === "madd-badal" && x.counts === 4 && x.citation.lines.includes(171))).toBe(true);
      const stop = annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 });
      expect(stop.some((x) => x.rule === "naql")).toBe(false);
      expect(stop.some((x) => x.rule === "madd-badal" && x.counts === 4)).toBe(true);
    }
    expect(annotate("قَالَ اِے", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql")).toBe(false); // The final lām of qāla was not sākin.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the single Qurʾānic site", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const a = annotateVerse(10, 53, { riwayah: WARSH_AZRAQ, corpus }).annotations;
    expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
    expect(a.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(171))).toBe(true);
  });
});
