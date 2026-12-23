import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_BAZZI_QUNBUL, REVIEWED_SAME_FATH_FIRST_WORDS, REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS, REVIEWED_JAA_ALA_SECOND_WORDS, REVIEWED_BAZZI_QUNBUL_WEAK, REVIEWED_SAME_VOWEL_WEAK, remainingBazziQunbul, type ResidualReference, type GapReference } from "../src/riwayat/ibn-kathir/reviewed-alignments.js";
import { BAZZI_TA_SITES } from "../src/riwayat/ibn-kathir/bazzi-ta-sites.js";
import { BAZZI_DOUBLED_TA } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { PRINT_SLIPS, QUNBUL_STOP_YA_PRINT_QUESTIONS } from "../src/riwayat/ibn-kathir/print-slips.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

interface Row { sura_no: number; aya_no: number; aya_text: string }
const cache = new Map<string, Row[]>();
function rawWord(path: string, surah: number, ayah: number, index: number): string {
  let rows = cache.get(path);
  if (!rows) { rows = JSON.parse(readFileSync(path, "utf8")) as Row[]; cache.set(path, rows); }
  const verse = rows.find(x => x.sura_no === surah && x.aya_no === ayah);
  if (!verse) throw new Error(`missing verse ${surah}:${ayah}`);
  const words = verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(w => /\p{L}/u.test(w.normalize("NFKD")));
  return words[index]!;
}
function word(path: string, surah: number, ayah: number, index: number): string {
  return [...rawWord(path, surah, ayah, index).normalize("NFKD")].filter(ch => /\p{L}/u.test(ch) && !/[\u06e5-\u06e8]/u.test(ch)).join("");
}

describe("source-identified Bazzi–Qunbul differences", () => {
  it("subtracts only identified source-backed gaps from the lossless baseline", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", "utf8")) as { "bazzi-qunbul": ResidualReference[] };
    const remaining = remainingBazziQunbul(ledger["bazzi-qunbul"]);
    expect(remaining.filter(x => x.strength === "target-only")).toHaveLength(1);
    expect(remaining.filter(x => x.strength === "source-only")).toHaveLength(2);
    expect(remaining.filter(x => x.strength === "weak-skeleton")).toHaveLength(0);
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
      const firstPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      const nextPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1).normalize("NFD");
      expect(firstPrint).toContain("ءَ");
      expect(nextPrint).toMatch(/^[اء]\u064e/u);
      // A second word is required: these are connected two-word cases.
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect(["ا", "ء"]).toContain([...following][0]);
    }
  });
  it("checks the two sourced first-hamza kasr and damm junctions", () => {
    for (const entry of REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(b).toBe(a + "ء");
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect([...following][0]).toBe("ا");
    }
  });
  it("anchors both words of the special jaa ala junction", () => {
    for (const entry of REVIEWED_JAA_ALA_SECOND_WORDS) {
      expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word)).toBe("ءال");
      expect(word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word)).toBe("ال");
      expect(entry.lines).toEqual([206, 207]);
    }
  });
  it("checks the 17 same-vowel weak-match first words and their following words", () => {
    expect(REVIEWED_SAME_VOWEL_WEAK).toHaveLength(17);
    for (const entry of REVIEWED_SAME_VOWEL_WEAK) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(b).toBe(a + "ء");
      const following = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1);
      expect([...following][0]).toBe("ا");
      const firstPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      const nextPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word + 1).normalize("NFD");
      const vowel = entry.entry === "same-fath" ? "\u064e" : "\u0650";
      expect(firstPrint).toContain("ء" + vowel);
      expect(nextPrint).toMatch(new RegExp(`^[اء]${vowel}`, "u"));
    }
  });
  it("anchors Qunbul's two initial-hamza junction exceptions", () => {
    for (const entry of REVIEWED_BAZZI_QUNBUL_WEAK.filter(x => x.entry === "aamantum-araf-and-nushur-aamintum")) {
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
      expect(a.startsWith("ء")).toBe(true);
      expect(b).toBe(a.slice(1));
    }
    expect(word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 7, 122, 1)).toBe("فرعون");
    const rows = cache.get("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json")!;
    const previous = rows.find(x => x.sura_no === 67 && x.aya_no === 16)!.aya_text;
    expect(previous).toContain("ٱلنُّشُورُ");
  });
  it("checks the raa al-Alaq weak match against the source-backed length alternatives", () => {
    const entry = REVIEWED_BAZZI_QUNBUL_WEAK.find(x => x.entry === "raahu-istaghna")!;
    const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", entry.surah, entry.bazzi.ayah, entry.bazzi.word);
    const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", entry.surah, entry.qunbul.ayah, entry.qunbul.word);
    expect(a).toBe("رءاه");
    expect(b).toBe("راه");
    const reading = SELECTED_FARSH.find(x => x.id === entry.entry)!;
    expect(reading.qunbul).toEqual(["alif-omitted", "alif-retained"]);
  });
  it("anchors each of the 31 source-named doubled ta sites in both prints", () => {
    expect(BAZZI_TA_SITES).toHaveLength(31);
    for (const [index, ref] of BAZZI_TA_SITES.entries()) {
      expect(ref.surah).toBe(BAZZI_DOUBLED_TA[index]!.surah);
      expect(ref.lines).toEqual(BAZZI_DOUBLED_TA[index]!.lines);
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.bazzi.ayah, ref.bazzi.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.qunbul.ayah, ref.qunbul.word);
      expect(a).toContain("تّ");
      expect(a.replace("تّ", "ت")).toBe(b);
    }
  });
  it("checks the sourced sirat reading against matching print differences", () => {
    const rows = JSON.parse(readFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", "utf8")) as Array<{ surah: number; strength: "exact-skeleton" | "weak-skeleton"; target: GapReference; source: GapReference }>;
    const source = SELECTED_USUL.find(x => x.id === "sirat")!;
    expect(source.lines).toEqual([108, 109]);
    expect(source.bazzi).toEqual(["sad"]);
    expect(source.qunbul).toEqual(["sin"]);
    let count = 0;
    for (const row of rows) {
      if (!row.target || !row.source || row.strength !== "exact-skeleton") continue;
      const a = word("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      if (!a.includes("صرط")) continue;
      const b = word("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", row.surah, row.source.ayah, row.source.word);
      expect(b).toBe(a);
      const bPrint = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", row.surah, row.source.ayah, row.source.word);
      const aPrint = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", row.surah, row.target.ayah, row.target.word);
      expect(bPrint).toContain("ۜ");
      expect(bPrint.replaceAll("ۜ", "")).toBe(aPrint);
      count++;
    }
    expect(count).toBeGreaterThan(10);
    console.log("Source-linked sirat print pairs:", count);
  });
  it("retains six stop-ya print questions for a mode-aware reader", () => {
    expect(QUNBUL_STOP_YA_PRINT_QUESTIONS).toHaveLength(6);
    for (const ref of QUNBUL_STOP_YA_PRINT_QUESTIONS) {
      const a = rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", ref.surah, ref.ayah, ref.word);
      const b = rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", ref.surah, ref.ayah, ref.word);
      expect(a).toMatch(/[\u064d\u0656]/u);
      expect(b).toContain("ۦ");
      expect(b).not.toMatch(/[\u064d\u0656]/u);
      expect(ref.lines).toEqual([794]);
    }
  });
  it("documents the Qunbul print slip in the second verb of al-Nisa", () => {
    const slip = PRINT_SLIPS[0]!;
    expect(slip.lines).toEqual([610]);
    expect(SELECTED_FARSH.find(x => x.id === slip.entry)?.qunbul).toEqual(["both-passive-zay-kasra"]);
    expect(rawWord("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", 4, 135, 13)).toBe("أُنزِلَ");
    expect(rawWord("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", 4, 135, 13)).toBe("أُنِزَلَ");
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
