import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("taqlīl at verse endings", () => {
  const opts = { riwayah: WARSH_AZRAQ, verseRef: { surah: 20, ayah: 1 } };
  it("derives the mandatory verse-ending inclination without its written hint", () => {
    for (const text of ["لِتَشْق۪ىٰ", "لِتَشْقَىٰ"]) {
      const a = annotate(text, opts).find((x) => x.rule === "taqlil" && x.citation.lines.includes(315))!;
      expect(a.confidence).toBe("certain");
      expect(a.wajh).toEqual({ selected: "taqlil", options: ["taqlil"] });
    }
  });
  it("does not infer inclination from tanwīn replacement or feminine hāʾ", () => {
    expect(annotate("هَمْساٗ", opts).some((x) => x.rule === "taqlil")).toBe(false);
    expect(annotate("دَحَاهَا", opts).some((x) => x.rule === "taqlil")).toBe(false); // suffixed hāʾ has a different ruling
    expect(annotate("مُوس۪ىٰ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 2, ayah: 1 } }).some((x) => x.rule === "taqlil" && x.citation.lines.includes(315))).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
    "recognizes three Madani-count verse endings", () => {
      const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
      const corpus = loadRiwayahCorpus(rows);
      for (const [s, a] of [[20, 1], [20, 8], [20, 10]] as const) {
        expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "taqlil" && x.citation.lines.includes(315))).toBe(true);
      }
    }
  );
});
