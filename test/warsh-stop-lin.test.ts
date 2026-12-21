import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("līn before a non-hamzah stop", () => {
  it("offers the three sourced readings only at a stop", () => {
    for (const text of ["خَوْفٌ", "قُرَيْشٍ", "بَيْتِ"]) {
      for (const choice of ["qasr", 4, 6] as const) {
        const riwayah = { ...WARSH_AZRAQ, maddLinStop: choice };
        expect(annotate(text, { riwayah }).some((a) => a.rule === "madd-lin")).toBe(false);
        const a = annotate(text, { riwayah, mode: "both" }).find((x) => x.rule === "madd-lin")!;
        expect(a.appliesIn).toBe("waqf");
        expect(a.citation.lines).toEqual([179, 180, 181]);
        expect(a.wajh?.options).toEqual(["qasr (unextended)", "4 ḥarakāt", "6 ḥarakāt"]);
        expect(a.counts).toBe(choice === "qasr" ? undefined : choice);
      }
    }
  });
  it("keeps the hamzah case separate and suppresses stop-only līn under rawm", () => {
    const qasr = { ...WARSH_AZRAQ, maddLinStop: "qasr" as const };
    const hamza = annotate("شَےْءٖ", { riwayah: qasr, mode: "stop" }).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(hamza.counts).toBe(4); // Warsh's hamzah case retains the selected 4/6 rule.
    const rawm = annotate("قُرَيْشٍ", { riwayah: { ...qasr, stopVowel: "rawm" }, mode: "stop" });
    expect(rawm.some((a) => a.rule === "madd-lin")).toBe(false);
    expect(annotate("قِيلَ", { riwayah: qasr, mode: "stop" }).some((a) => a.rule === "madd-lin")).toBe(false); // The yāʾ follows kasrah and is a madd letter.
    expect(() => annotate("خَوْفٌ", { riwayah: { ...qasr, maddLinStop: 2 as never } })).toThrow(/maddLinStop/);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds three source examples in the supplied corpus", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[106, 1], [106, 3], [106, 5]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations.some((x) => x.rule === "madd-lin" && x.citation.lines.includes(181))).toBe(true);
    }
  });
});
