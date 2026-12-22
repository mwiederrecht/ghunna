import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("special hamzah and nūn forms", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("derives lialla from its letters", () => {
    for (const text of ["لِيَ۬لَّا", "لِّيَ۬لَّا", "لِيَلَّا"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ibdal-hamzah" && a.citation.lines.includes(224))).toBe(true);
    }
    expect(annotate("لِسَانٖ", opts).some((a) => a.citation.lines.includes(224))).toBe(false);
  });
  it("exposes both ways of taʾmannā", () => {
    const text = "تَامَ۬نَّا";
    expect(annotate(text, opts).find((a) => a.rule === "taamanna")?.wajh).toEqual({ selected: "ishmam", options: ["ishmam", "ikhtilas"] });
    expect(annotate(text.replace("۬", ""), { riwayah: { ...WARSH_AZRAQ, taamanna: "ikhtilas" } }).find((a) => a.rule === "taamanna")?.wajh?.selected).toBe("ikhtilas");
    for (const mode of ["continue", "stop", "both"] as const)
      expect(annotate(text, { ...opts, mode }).some((a) => a.rule === "taamanna")).toBe(true);
    expect(annotate("ءَامَنَّا", opts).some((a) => a.rule === "taamanna")).toBe(false); // Different word, with one nūn sequence.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("softens the second hamzah of aʾimmah at all five sites", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[9, 12], [21, 72], [28, 4], [28, 41], [32, 24]] as const) {
      expect(annotateVerse(s, a, { ...opts, corpus }).annotations.some((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(199) && x.wajh?.selected === "tashil")).toBe(true);
    }
    expect(annotate("أَمَمٞ", opts).some((x) => x.citation.lines.includes(199))).toBe(false); // One hamzah, not aʾimmah.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("handles the three āamantum sites and ālihatunā", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[7, 122], [20, 70], [26, 48], [43, 58]] as const) {
      const anns = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations;
      expect(anns.some((x) => x.rule === "hamzatayn-kalima" && x.wajh?.selected === "tashil" && x.citation.lines.includes(189))).toBe(true);
      expect(anns.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(189))).toBe(true);
    }
  });
});
