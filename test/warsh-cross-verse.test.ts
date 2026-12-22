import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("Warsh separated madd across verse boundaries", () => {
  it("uses supplied following text and preserves the source range", () => {
    for (const text of ["إِنَّآ", "مُوس۪ىٰٓ", "فِےٓ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ, followingText: "إِلَّا" }).find((x) => x.rule === "madd-munfasil")!;
      expect(a.counts).toBe(6);
      expect(a.range[1]).toBeLessThanOrEqual([...text].length);
    }
    expect(annotate("إِنَّآ", { riwayah: WARSH_AZRAQ, followingText: "قَالَ" }).some((a) => a.rule === "madd-munfasil")).toBe(false);
  });
  it("suppresses the cross-verse rule at a stop", () => {
    const base = { riwayah: WARSH_AZRAQ, followingText: "إِلَّا" };
    expect(annotate("إِنَّآ", { ...base, mode: "stop" }).some((a) => a.rule === "madd-munfasil")).toBe(false);
    expect(annotate("إِنَّآ", { ...base, stopAt: 0 }).some((a) => a.rule === "madd-munfasil")).toBe(false);
    expect(annotate("إِنَّآ", { ...base, mode: "both" }).find((a) => a.rule === "madd-munfasil")?.appliesIn).toBe("wasl");
  });
  it("recognizes linking ṣilah before a hamzah in the following verse", () => {
    for (const text of ["عَلَيْهِمُۥٓ", "لَهُۥٓ", "بِهِۦٓ"]) {
      const annotations = annotate(text, { riwayah: WARSH_AZRAQ, followingText: "إِلَّا" });
      expect(annotations.some((a) => a.rule === "sila-mim-jam" || a.rule === "sila-ha-kinayah")).toBe(true);
      expect(annotations.some((a) => a.rule === "madd-munfasil")).toBe(true);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses the caller's corpus for the next verse", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    const result = annotateVerse(20, 1, { riwayah: WARSH_AZRAQ, corpus });
    const last = [...result.text].length;
    expect(result.annotations.some((a) => a.rule === "madd-munfasil" && a.range[1] === last)).toBe(true);
    expect(annotateVerse(20, 1, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations.some((a) => a.rule === "madd-munfasil" && a.range[1] === last)).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses the preceding verse for inferred naql and honors a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const [s, a] of [[2, 174], [3, 22], [4, 51]] as const) {
      const linked = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      const start = [...linked.text].findIndex((c) => !/\s/u.test(c));
      expect(linked.annotations.some((x) => x.rule === "naql" && x.range[0] === start && x.confidence === "certain")).toBe(true);
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus, startFresh: true }).annotations.some((x) => x.rule === "naql" && x.range[0] === start)).toBe(false);
    }
    expect(annotate("ا۟وْلَٰٓئِكَ", { riwayah: WARSH_AZRAQ, precedingText: "قَالَ" }).some((x) => x.rule === "naql")).toBe(false); // The preceding sound is moving, not sākin or tanwīn.
  });
});
