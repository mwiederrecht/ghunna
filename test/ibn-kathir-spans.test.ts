import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { remainingBazziQunbul, SEGMENTATION_QUESTIONS, type ResidualReference } from "../src/riwayat/ibn-kathir/reviewed-alignments.js";
import { remainingBazziHafs, remainingQunbulHafs } from "../src/riwayat/ibn-kathir/reviewed-hafs-alignments.js";
import { BAZZI_HAFS_OATH_SPAN, COMMON_HAFS_SPANS, explainSpanRows } from "../src/riwayat/ibn-kathir/span-alignment.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { IDAFA_SITES } from "../src/riwayat/ibn-kathir/ya-idafa.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function words(path: string, surah: number, ayah: number): string[] {
  const rows = JSON.parse(readFileSync(path, "utf8")) as Verse[];
  const verse = rows.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah);
  if (!verse) throw new Error(`Missing ${surah}:${ayah}`);
  return verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1)
    .filter(x => /\p{L}/u.test(x.normalize("NFKD")));
}

describe("source-linked one-to-many spans", () => {
  it("conserves the remaining words on both Hafs comparisons", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as Record<string, ResidualReference[]>;
    const qunbul = remainingQunbulHafs(ledger["qunbul-hafs"]!);
    const bazzi = remainingBazziHafs(ledger["bazzi-hafs"]!);
    const q = explainSpanRows(qunbul, COMMON_HAFS_SPANS);
    const b = explainSpanRows(bazzi, [...COMMON_HAFS_SPANS, BAZZI_HAFS_OATH_SPAN]);
    expect(q.explanations.map(x => x.rowIndices.length)).toEqual([2, 3, 2, 3]);
    expect(b.explanations.map(x => x.rowIndices.length)).toEqual([2, 3, 2, 3, 3]);
    expect(q.remaining).toEqual([]);
    expect(b.remaining).toEqual([]);
    expect(() => explainSpanRows(qunbul.slice(1), COMMON_HAFS_SPANS)).toThrow();
    for (const span of [...COMMON_HAFS_SPANS, BAZZI_HAFS_OATH_SPAN]) {
      const cited = SELECTED_FARSH.find(x => x.id === span.entry) ?? IDAFA_SITES.find(x => x.phrase === span.entry && x.surah === span.surah);
      expect(cited?.lines).toEqual(span.lines);
    }
  });

  it("anchors the word divisions while retaining the Qunbul print question", () => {
    const bazzi = "vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json";
    const qunbul = "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json";
    const hafs = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
    for (const path of [bazzi, qunbul]) {
      expect(words(path, 7, 97).slice(0, 2)).toEqual(["أَوۡ", "أَمِنَ"]);
      expect(words(path, 36, 21).slice(0, 2)).toEqual(["وَمَا", "لِيَ"]);
      expect(words(path, 37, 17).slice(0, 2)).toEqual(["أَوَ", "ءَابَآؤُنَا"]);
      expect(words(path, 40, 26)[12]).toBe("وَأَن");
    }
    expect(words(hafs, 7, 98)[0]).toBe("أَوَأَمِنَ");
    expect(words(hafs, 36, 22)[0]).toBe("وَمَالِيَ");
    expect(words(hafs, 37, 17)[0]).toBe("أَوَءَابَآؤُنَا");
    expect(words(hafs, 40, 26).slice(12, 14)).toEqual(["أَوۡ", "أَن"]);
    expect(words(bazzi, 75, 1)[0]).toBe("لَأُاْقۡسِمُ");
    expect(words(qunbul, 75, 1).slice(0, 2)).toEqual(["لَاْ", "أُقۡسِمُ"]);
    expect(words(hafs, 75, 1).slice(0, 2)).toEqual(["لَآ", "أُقۡسِمُ"]);
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as Record<string, ResidualReference[]>;
    const structural = explainSpanRows(remainingBazziQunbul(ledger["bazzi-qunbul"]!), [BAZZI_HAFS_OATH_SPAN]);
    expect(structural.remaining).toEqual([]);
    expect(SEGMENTATION_QUESTIONS).toHaveLength(1);
    expect(SEGMENTATION_QUESTIONS[0]!.question).toContain("Verify encoding");
  });
});
