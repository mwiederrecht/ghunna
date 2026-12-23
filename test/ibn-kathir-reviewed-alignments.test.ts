import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_BAZZI_QUNBUL, REVIEWED_SAME_FATH_FIRST_WORDS, remainingBazziQunbul, type ResidualReference } from "../src/riwayat/ibn-kathir/reviewed-alignments.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

interface Row { sura_no: number; aya_no: number; aya_text: string }
const cache = new Map<string, Row[]>();
function word(path: string, surah: number, ayah: number, index: number): string {
  let rows = cache.get(path);
  if (!rows) { rows = JSON.parse(readFileSync(path, "utf8")) as Row[]; cache.set(path, rows); }
  const verse = rows.find(x => x.sura_no === surah && x.aya_no === ayah);
  if (!verse) throw new Error(`missing verse ${surah}:${ayah}`);
  const words = verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(w => /\p{L}/u.test(w.normalize("NFKD")));
  return [...words[index]!.normalize("NFKD")].filter(ch => /\p{L}/u.test(ch)).join("");
}

describe("source-identified Bazzi–Qunbul differences", () => {
  it("subtracts only identified source-backed gaps from the lossless baseline", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as { "bazzi-qunbul": ResidualReference[] };
    const remaining = remainingBazziQunbul(ledger["bazzi-qunbul"]);
    expect(remaining.filter(x => x.strength === "target-only")).toHaveLength(5);
    expect(remaining.filter(x => x.strength === "source-only")).toHaveLength(6);
    expect(remaining.filter(x => x.strength === "weak-skeleton")).toHaveLength(20);
    expect(() => remainingBazziQunbul(ledger["bazzi-qunbul"].slice(1, 10))).toThrow();
  });
  it("checks the first-word evidence for each cited same-fath junction", () => {
    expect(REVIEWED_SAME_FATH_FIRST_WORDS).toHaveLength(26);
    for (const entry of REVIEWED_SAME_FATH_FIRST_WORDS) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(["جا", "وجا", "شا"]).toContain(a);
      expect(b).toBe(a + "ء");
      expect(entry.lines).toContain(202);
      // A second word is required: these are connected two-word cases.
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect(["ا", "ء"]).toContain([...following][0]);
    }
  });
  it("checks the source-linked words against both external editions", () => {
    const expected = [["ليذيقهم", "لنذيقهم"], ["لتنذر", "لينذر"]];
    for (const [i, entry] of REVIEWED_BAZZI_QUNBUL.entries()) {
      const source = SELECTED_FARSH.find(x => x.id === entry.entry);
      expect(source?.lines).toEqual(entry.lines);
      expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word)).toBe(expected[i]![0]);
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word)).toBe(expected[i]![1]);
    }
  });
});
