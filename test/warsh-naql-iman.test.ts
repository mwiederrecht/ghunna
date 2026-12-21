import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const opts = { riwayah: WARSH_AZRAQ };
describe("the yāʾ of al-īmān after naql", () => {
  it("derives the badal after the transferred hamzah", () => {
    for (const text of ["لِلِايمَٰنِ", "بِالِايمَٰنِ", "وَالِايمَٰنَ"]) {
      const a = annotate(text, opts);
      expect(a.some((x) => x.rule === "naql" && x.citation.lines.includes(226))).toBe(true);
      expect(a.some((x) => x.rule === "madd-badal" && x.counts === 4 && x.citation.lines.includes(171))).toBe(true);
      expect(annotate(text, { ...opts, mode: "stop" }).some((x) => x.rule === "madd-badal" && x.counts === 4)).toBe(true);
    }
    expect(annotate("اُ۬لَايْمَٰنَ", opts).some((x) => x.rule === "madd-badal")).toBe(false); // al-aymān (oaths) has a fatḥah and yāʾ al-līn, not īmān.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the contracted source example and other occurrences", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[3, 193], [2, 107], [30, 55]] as const) {
      expect(annotateVerse(s, a, { ...opts, corpus }).annotations.some((x) => x.rule === "madd-badal" && x.citation.lines.includes(226))).toBe(true);
    }
  });
});
