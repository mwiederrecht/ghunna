import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tokenizeKfgqpc } from "../src/riwayat/common/kfgqpc-tokenizer.js";
import { alignmentLedger, type WordRef } from "../src/riwayat/ibn-kathir/alignment-ledger.js";

type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function corpus(path: string): Map<number, WordRef[]> {
  const records = JSON.parse(readFileSync(path, "utf8")) as Row[];
  const surahs = new Map<number, WordRef[]>();
  for (const record of records) {
    const surah = record.sura_no ?? record.sora;
    if (!surah) throw new Error("Missing surah reference");
    const text = record.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    if (text === record.aya_text) throw new Error(`Missing verse suffix: ${surah}:${record.aya_no}`);
    const row = surahs.get(surah) ?? [];
    // This inventory uses only a coarse letter skeleton for matching. Keep
    // each original whitespace-delimited print word separately and intact;
    // the shared KFGQPC sound tokenizer does not yet support these editions.
    const printedWords = text.split(/[ \u00a0]+/u).filter(Boolean);
    let index = 0;
    for (const print of printedWords) {
      const letters = [...print.normalize("NFKD")].filter(ch => /\p{L}/u.test(ch)).join("").replace(/\u066e/gu, "ي");
      if (!letters) {
        if (/^[\u06d6-\u06ed]+$/u.test(print)) continue; // standalone section or stop sign
        throw new Error(`No letter skeleton: ${surah}:${record.aya_no}:${index}`);
      }
      const word = tokenizeKfgqpc(letters).words[0]!;
      row.push({ ayah: record.aya_no, index: index++, word, print });
    }
    surahs.set(surah, row);
  }
  return surahs;
}

// This is a textual inventory only: matching after removal of signs is
// not evidence that the two transmitted sounds or their lengths match.
const withoutOutcomeMarks = (s: string) => s.normalize("NFD")
  .replace(/[\u0640\u0653\u06d6-\u06dc\u06df\u06e2\u06e9\u06ea\u06ec\u06ed]/gu, "")
  .normalize("NFC");

function count(rows: ReturnType<typeof alignmentLedger>) {
  return { exact: rows.filter(x => x.strength === "exact-skeleton").length,
    weak: rows.filter(x => x.strength === "weak-skeleton").length,
    targetOnly: rows.filter(x => x.strength === "target-only").length,
    sourceOnly: rows.filter(x => x.strength === "source-only").length,
    targetWords: rows.filter(x => x.target).length,
    sourceWords: rows.filter(x => x.source).length,
    exactPrintDifferent: rows.filter(x => x.strength === "exact-skeleton" && x.printDiffers).length,
    exactDifferentOnlyInRemovedSigns: rows.filter(x => x.strength === "exact-skeleton" && x.printDiffers &&
      withoutOutcomeMarks(x.target!.print) === withoutOutcomeMarks(x.source!.print)).length,
    printDifferent: rows.filter(x => x.printDiffers).length };
}

describe("Ibn Kathir provisional alignment inventory", () => {
  it("removes maddah even when Unicode would compose it with alif", () => {
    expect(withoutOutcomeMarks("بِمَآ")).toBe(withoutOutcomeMarks("بِمَا"));
    expect(withoutOutcomeMarks("ءَأَنذَرۡتَهُمۡ")).not.toBe(withoutOutcomeMarks("ءَانذَرۡتَهُمۡ"));
  });
  it("retains every word on both sides of each whole-surah pair", () => {
    const corpora = [
      corpus("vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json"),
      corpus("vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"),
      corpus("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"),
    ];
    const totals = [];
    const residuals: Record<string, unknown[]> = {};
    const bazziQunbulPrintDifferences: unknown[] = [];
    // Compact, reference-only list of every exact-skeleton print inequality
    // against Hafs. It intentionally includes sites already source-reviewed.
    const exactHafs: Record<string, Record<string, number[][]>> = {};
    const names = ["bazzi-qunbul", "bazzi-hafs", "qunbul-hafs"];
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]] as const) {
      const all: ReturnType<typeof alignmentLedger> = [];
      const name = names[totals.length]!;
      const pending: unknown[] = [];
      residuals[name] = pending;
      if (name !== "bazzi-qunbul") exactHafs[name] = {};
      for (let surah = 1; surah <= 114; surah++) {
        const target = corpora[a]!.get(surah)!, source = corpora[b]!.get(surah)!;
        expect(target?.length).toBeGreaterThan(0);
        expect(source?.length).toBeGreaterThan(0);
        const rows = alignmentLedger(target, source);
        expect(rows.flatMap(x => x.target ? [x.target] : [])).toEqual(target);
        expect(rows.flatMap(x => x.source ? [x.source] : [])).toEqual(source);
        all.push(...rows);
        const ref = (value: WordRef | undefined) => value && ({ ayah: value.ayah, word: value.index });
        for (const row of rows) {
          if (row.strength !== "exact-skeleton") {
            pending.push({ surah, strength: row.strength, target: ref(row.target), source: ref(row.source) });
          }
          if (name === "bazzi-qunbul" && row.printDiffers) {
            bazziQunbulPrintDifferences.push({ surah, strength: row.strength, target: ref(row.target), source: ref(row.source) });
          }
          if (name !== "bazzi-qunbul" && row.strength === "exact-skeleton" && row.printDiffers) {
            const list = exactHafs[name]![String(surah)] ??= [];
            list.push([row.target!.ayah, row.target!.index, row.source!.ayah, row.source!.index,
              Number(withoutOutcomeMarks(row.target!.print) === withoutOutcomeMarks(row.source!.print))]);
          }
        }
      }
      totals.push(count(all));

    }
    if (process.env.IBN_KATHIR_WRITE_RESIDUALS === "1") {
      writeFileSync("src/riwayat/ibn-kathir/alignment-residuals.json", JSON.stringify(residuals, null, 2) + "\n");
      writeFileSync("src/riwayat/ibn-kathir/bazzi-qunbul-print-differences.json", JSON.stringify(bazziQunbulPrintDifferences, null, 2) + "\n");
    }
    for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
      const refs = Object.values(exactHafs[name]!).flat();
      expect(refs).toHaveLength(totals[index + 1]!.exactPrintDifferent);
      expect(refs.filter(x => x[4] === 1)).toHaveLength(totals[index + 1]!.exactDifferentOnlyInRemovedSigns);
    }
    if (process.env.IBN_KATHIR_WRITE_EXACT_REFS === "1") {
      writeFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", JSON.stringify({
        fields: ["targetAyah", "targetWord", "hafsAyah", "hafsWord", "equalAfterRemovingSelectedSigns"],
        status: "Print inequality inventory only; includes source-reviewed words and does not establish sound equality or difference.",
        pairs: exactHafs,
      }) + "\n");
    }
    console.log("Alignment inventories (Bazzi–Qunbul, Bazzi–Hafs, Qunbul–Hafs):", totals);
  }, 180000);
});
