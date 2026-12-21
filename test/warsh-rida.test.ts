import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("the within-word naql in ridʾan", () => {
  it("recognizes the named exception in continuation and when stopping on it", () => {
    const text = "مَعِے رِداٗ";
    for (const mode of ["continue", "stop", "both"] as const) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ, mode });
      expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(234) && x.confidence === "certain")).toBe(true);
    }
    expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).some((x) => x.rule === "madd-iwad")).toBe(true);
    expect(annotate("هَٰذَا رِداٗ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql" && x.citation.lines.includes(234))).toBe(false); // The ordinary lexical shape without the transmitted context is not enough.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the unique supplied-corpus occurrence", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    expect(annotateVerse(28, 34, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "naql" && x.citation.lines.includes(234))).toBe(true);
  });
});
