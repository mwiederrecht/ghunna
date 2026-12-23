import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { greatIdgham } from "../src/riwayat/abu-amr/great-idgham.js";
import { WITHIN_WORD_IDENTICAL_SITES } from "../src/riwayat/abu-amr/great-idgham-sites.js";
const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no: number; aya_no: number; aya_text: string };
function kafMarks(word: string): string[] {
  return [...word.matchAll(/ك([^\p{L}\s]*)/gu)].map(m => m[1] ?? "");
}
describe("the two source-named within-word identical sites", () => {
  it("has exactly the two sites and applies the cited rule independent of a printed sign", () => {
    expect(WITHIN_WORD_IDENTICAL_SITES.map(site => site.id)).toEqual(["manasikakum", "salakakum"]);
    for (const site of WITHIN_WORD_IDENTICAL_SITES) {
      const result = greatIdgham({ transmitter: "susi", boundary: "within-word", connected: false,
        first: site.first, second: site.second, firstVowel: "a", secondVowel: "u", before: "moving",
        firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: site.id });
      expect(result).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [117] });
    }
  });
  it.skipIf(Object.values(paths).some(p => !existsSync(p)))("checks the printed kaf outcomes as external evidence", () => {
    const editions = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<"duri" | "susi", Row[]>;
    for (const site of WITHIN_WORD_IDENTICAL_SITES) {
      const read = (edition: "duri" | "susi") => {
        const [surah, ayah] = site.reference[edition];
        const verse = editions[edition].find(row => row.sura_no === surah && row.aya_no === ayah)!;
        return verse.aya_text.split(/\s+/u).filter(Boolean)[site.wordIndex[edition]]!;
      };
      const duri = kafMarks(read("duri")), susi = kafMarks(read("susi"));
      expect(duri).toHaveLength(2);
      expect(susi).toHaveLength(2);
      expect(duri[0]).toContain("\u064e");
      expect(susi[0]).not.toContain("\u064e");
      expect(susi[1]).toContain("\u0651");
    }
  });
});
