import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("badal after naql", () => {
  it("recognizes the long alif following a transferred hamzah", () => {
    for (const text of ["مَنَ اٰمَنَ", "اَ۪بْنَيَ اٰدَمَ", "وَلَقَدَ اٰتَيْنَا"]) {
      for (const input of [text, text.replace(/[۪۬۟ٓ]/gu, "")]) {
        const a = annotate(input, { riwayah: WARSH_AZRAQ });
        expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
        expect(a.some((x) => x.rule === "madd-badal" && x.counts === 4 && x.citation.lines.includes(171))).toBe(true);
        const stopped = annotate(input, { riwayah: WARSH_AZRAQ, stopAt: 0 });
        expect(stopped.some((x) => x.rule === "naql")).toBe(false);
        expect(stopped.some((x) => x.rule === "madd-badal" && x.counts === 4)).toBe(true);
      }
    }
    expect(annotate("قَالَ اٰمَنَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql")).toBe(false); // Moving lām cannot receive naql.
  });
  it("distinguishes the stop-induced madd from badal in both mode", () => {
    const a = annotate("مِنَ اٰلِ", { riwayah: WARSH_AZRAQ, mode: "both" });
    expect(a.some((x) => x.rule === "madd-badal" && x.appliesIn === "wasl")).toBe(true);
    expect(a.some((x) => x.rule === "madd-arid-lissukun" && x.appliesIn === "waqf" && x.counts === 6)).toBe(true);
  });
  it("does not classify the six-count interrogative replacement as ordinary badal", () => {
    const a = annotate("قُلَ آٰلذَّكَرَيْنِ", { riwayah: WARSH_AZRAQ });
    expect(a.some((x) => x.rule === "naql")).toBe(true);
    expect(a.some((x) => x.rule === "hamzatayn-kalima" && x.counts === 6)).toBe(true);
    expect(a.some((x) => x.rule === "madd-badal")).toBe(false);
  });
  it("recognizes the long wāw after a transferred ḍammah", () => {
    for (const text of ["مَنُ ا۟وتِيَ", "قَدُ ا۟وتِيتَ", "فَقَدُ ا۟وتِيَ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
      expect(a.some((x) => x.rule === "madd-badal" && x.counts === 4 && x.citation.lines.includes(171))).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "naql")).toBe(false);
    }
    expect(annotate("قَالُوٓاْ أُوتُواْ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "naql")).toBe(false); // A preceding madd wāw does not receive naql.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the sourced patterns in separate verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 61], [5, 29], [2, 86]] as const) {
      const result = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      expect(result.annotations.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
      expect(result.annotations.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(226))).toBe(true);
    }
  });
});
