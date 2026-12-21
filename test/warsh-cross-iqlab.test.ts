import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("iqlāb at a supplied verse boundary", () => {
  it("derives explicit tanwīn before bāʾ and respects stop modes", () => {
    const opts = { riwayah: WARSH_AZRAQ, followingText: "بَلْ قَالَ" };
    expect(annotate("عَلِيمٞ", opts).find((a) => a.rule === "iqlab")?.confidence).toBe("certain");
    expect(annotate("عَلِيمٞ", { ...opts, mode: "both" }).find((a) => a.rule === "iqlab")?.appliesIn).toBe("wasl");
    expect(annotate("عَلِيمٞ", { ...opts, mode: "stop" }).some((a) => a.rule === "iqlab")).toBe(false);
    expect(annotate("عَلِيمٞ", { ...opts, followingText: "قَالَ" }).some((a) => a.rule === "iqlab")).toBe(false); // qāf does not cause iqlāb
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds sourced vowel forms before three next verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[32, 9], [37, 45], [80, 14]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "iqlab" && x.waqfDependent)).toBe(true);
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations.some((x) => x.rule === "iqlab" && x.waqfDependent)).toBe(false);
    }
  });
});
