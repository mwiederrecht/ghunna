import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("badal after a changed hamzah", () => {
  const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
  it("derives āyah and ālihah after a kasrah hamzah", () => {
    for (const text of ["اَ۬لسَّمَآءِ اَ۟يَةٗ", "هَٰٓؤُلَآءِ اَ۟لِهَةٗ", "السَّمَآءِ اَ۟يَةٗ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.find((x) => x.rule === "madd-badal" && x.citation.lines.includes(210))?.counts).toBe(4);
      expect(a.find((x) => x.rule === "hamzatayn-kalimatayn" && x.citation.lines.includes(210))?.wajh?.selected).toBe("ibdal-ya");
      expect(a.find((x) => x.rule === "hamzatayn-kalimatayn" && x.citation.lines.includes(210))?.confidence).toBe("certain");
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "hamzatayn-kalimatayn" && x.citation.lines.includes(210))).toBe(false);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(210))).toBe(true);
      expect(annotate(text.replace(/۟/gu, ""), { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(210))).toBe(true);
    }
    expect(annotate("جَآءَ اَ۟يَةٗ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(210))).toBe(false); // First hamzah is open, not kasrah.
    expect(annotate("اَ۬لسَّمَآءِ اِ۟يَةٗ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(210))).toBe(false); // This lexical treatment requires an open second hamzah.
  });
  it.skipIf(!existsSync(path))("shows jāʾa āli alternatives at both sites", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
    for (const [s, a] of [[15, 61], [54, 41]] as const) {
      const base = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      const choice = base.annotations.find((x) => x.rule === "hamzatayn-kalimatayn" && x.citation.lines.includes(206))!;
      expect(choice.wajh).toEqual({ selected: "ibdal-2", options: ["tashil-4", "ibdal-2", "ibdal-6"] });
      expect(choice.confidence).toBe("certain");
      const softened = annotateVerse(s, a, { riwayah: { ...WARSH_AZRAQ, jaaAlHamza: "tashil" }, corpus });
      expect(softened.annotations.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(206))).toBe(true);
      for (const maddBadal of [2, 4, 6] as const) {
        const riwayah = { ...WARSH_AZRAQ, jaaAlHamza: "tashil" as const, maddBadal, dhawatAlYa: maddBadal === 2 ? "fath" as const : "taqlil" as const };
        const selected = annotateVerse(s, a, { riwayah, corpus }).annotations;
        expect(selected.find(x => x.rule === "hamzatayn-kalimatayn" && x.citation.lines.includes(206))?.wajh?.selected).toBe(`tashil-${maddBadal}`);
        expect(selected.find(x => x.rule === "madd-badal" && x.citation.lines.includes(206))?.counts).toBe(maddBadal);
      }
    }
  });
});
