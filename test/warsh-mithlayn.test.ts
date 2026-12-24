import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const opts = { riwayah: WARSH_AZRAQ };
describe("identical consonants for Warsh", () => {
  it("merges a sākin consonant into an identical one", () => {
    for (const text of ["اِ۪ضْرِب بِّعَصَاكَ", "وَاذْكُر رَّبَّكَ", "يُسْرِف فِّے"]) {
      expect(annotate(text, opts).some((a) => a.rule === "idgham-mithlayn" && a.citation.lines.includes(276))).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "idgham-mithlayn")).toBe(false);
    }
    expect(annotate("قَالُواْ وَأَقْبَلُواْ", opts).some((a) => a.rule === "idgham-mithlayn")).toBe(false); // The first wāw is a madd letter.
    expect(annotate("فِے يَتَٰمَىٰ", opts).some((a) => a.rule === "idgham-mithlayn")).toBe(false); // A final madd yāʾ is preserved before yāʾ.
  });
  it("offers both transmitted māliyah–halaka readings", () => {
    const text = "مَالِيَه هَّلَكَ";
    for (const selected of ["idgham", "sakt"] as const) {
      const a = annotate(text, { riwayah: { ...WARSH_AZRAQ, maliyahHa: selected } });
      expect(a.some((x) => x.wajh?.selected === selected && x.wajh.options.length === 2 && x.citation.lines.includes(276))).toBe(true);
      expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, maliyahHa: selected }, stopAt: 0 }).some((x) => x.wajh?.selected === selected)).toBe(false);
    }
    expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, maliyahHa: "bad" as never } })).toThrow(/maliyahHa/);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the special junction across the supplied verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const a = annotateVerse(69, 28, { riwayah: WARSH_AZRAQ, corpus, mode: "both" }).annotations.find((x) => x.rule === "sakt" && x.citation.lines.includes(276));
    expect(a?.wajh?.selected).toBe("sakt");
    expect(a?.appliesIn).toBe("wasl");
    expect(annotateVerse(69, 28, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations.some((x) => x.rule === "sakt" && x.citation.lines.includes(276))).toBe(false);
  });
});
