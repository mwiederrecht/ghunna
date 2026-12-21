import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("the coupled hāʾ readings of kitābiyah and māliyah", () => {
  it("derives each valid kitābiyah reading and suppresses the junction at a stop", () => {
    const text = "كِتَٰبِيَهْ إِنِّي";
    for (const [kitabiyahHa, maliyahHa] of [["sukun", "sakt"], ["naql", "idgham"]] as const) {
      const riwayah = { ...WARSH_AZRAQ, kitabiyahHa, maliyahHa };
      const a = annotate(text, { riwayah }).find((x) => x.citation.lines.includes(234))!;
      expect(a.wajh?.selected).toBe(kitabiyahHa);
      expect(a.tahrirat).toContain("234");
      expect(annotate(text, { riwayah, stopAt: 0 }).some((x) => x.citation.lines.includes(234))).toBe(false);
    }
    expect(annotate("حِسَابِيَهْ إِنِّي", { riwayah: WARSH_AZRAQ }).some((x) => x.citation.lines.includes(234))).toBe(false); // Different hāʾ al-sakt.
  });
  it("rejects incompatible pairs even outside these verses", () => {
    for (const [kitabiyahHa, maliyahHa] of [["sukun", "idgham"], ["naql", "sakt"]] as const) {
      expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, kitabiyahHa, maliyahHa } })).toThrow(/kitābiyah/);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("handles the Madani verse boundary in both directions", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const defaultResult = annotateVerse(69, 18, { riwayah: WARSH_AZRAQ, corpus, mode: "both" }).annotations.find((x) => x.citation.lines.includes(234));
    expect(defaultResult?.wajh?.selected).toBe("sukun");
    expect(defaultResult?.appliesIn).toBe("wasl");
    const riwayah = { ...WARSH_AZRAQ, kitabiyahHa: "naql" as const, maliyahHa: "idgham" as const };
    expect(annotateVerse(69, 18, { riwayah, corpus }).annotations.some((x) => x.rule === "naql" && x.citation.lines.includes(234))).toBe(true);
    expect(annotateVerse(69, 19, { riwayah, corpus }).annotations.some((x) => x.rule === "silent" && x.citation.lines.includes(234))).toBe(true);
    expect(annotateVerse(69, 19, { riwayah, corpus, startFresh: true }).annotations.some((x) => x.rule === "silent" && x.citation.lines.includes(234))).toBe(false);
  });
});
