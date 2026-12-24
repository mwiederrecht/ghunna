import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter, Word } from "../src/tokenizer.js";
import { alignThreeEditions, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";

const paths = {
  duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json",
  susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json",
  hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json",
};
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type PrintedLetter = { base: string; marks: string };
function printedLetters(spelling: string): PrintedLetter[] {
  const letters: PrintedLetter[] = [];
  for (const char of spelling.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) letters.push({ base: char, marks: "" });
    else if (letters.length) letters[letters.length - 1]!.marks += char;
  }
  return letters;
}

/** Test-only skeletal reader. It makes no pronunciation decisions and is not
 * an engine tokenizer; ignored marks cannot select a rule or prove a match. */
function readCorpus(path: string): { rows: number; surahs: Map<number, ReferencedWord[]>; spellings: Map<string, string> } {
  const input = JSON.parse(readFileSync(path, "utf8")) as Row[];
  const surahs = new Map<number, ReferencedWord[]>();
  const spellings = new Map<string, string>();
  for (const row of input) {
    const surah = row.sura_no ?? row.sora;
    if (surah === undefined) throw new Error("missing surah number");
    const words = surahs.get(surah) ?? [];
    surahs.set(surah, words);
    const text = row.aya_text.replace(/[\s\u00a0]+[\u0660-\u0669]+\s*$/u, "");
    let index = 0;
    for (const spelling of text.split(/[\s\u00a0]+/u)) {
      const letters: Letter[] = [];
      let pos = 0;
      const add = (base: number) => letters.push({ base, start: pos, end: pos + 1, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] });
      for (const char of spelling) {
        const cp = char.codePointAt(0)!;
        if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); }
        else if (cp === 0x066e) add(YEH_HAMZA);
        else if (BASE_LETTERS.has(cp)) add(cp);
        pos++;
      }
      if (!letters.length) continue;
      const word: Word = { letters, start: 0, end: pos, index };
      spellings.set(`${surah}:${row.aya_no}:${index}`, spelling.normalize("NFD"));
      words.push({ surah, ayah: row.aya_no, index: index++, word });
    }
  }
  return { rows: input.length, surahs, spellings };
}

describe.skipIf(Object.values(paths).some(path => !existsSync(path)))("three KFGQPC corpora: lossless alignment ledger", () => {
  it("retains every skeletal word across verse-boundary differences", () => {
    const d = readCorpus(paths.duri), s = readCorpus(paths.susi), h = readCorpus(paths.hafs);
    expect([d.rows, s.rows, h.rows]).toEqual([6217, 6217, 6236]);
    expect([d.surahs.size, s.surahs.size, h.surahs.size]).toEqual([114, 114, 114]);
    const counts = { duri: 0, susi: 0, hafs: 0, missingSusi: 0, susiOnly: 0, missingHafs: 0, hafsOnly: 0, weakSusi: 0, weakHafs: 0 };
    const printComparison = { exactDuriSusi: 0, exactDuriSusiDifferentPrint: 0, exactDuriHafs: 0, exactDuriHafsDifferentPrint: 0 };
    const printMergeCandidates: Record<string, number> = {};
    let printedMergeCandidates = 0, sourceSampleSeen = 0;
    const sourceSample = JSON.parse(readFileSync("src/riwayat/abu-amr/source-phrase-idgham-audit.json", "utf8")) as { sites: { first: { surah: number; ayah: number; index: number } }[] };
    const sampleRefs = new Set(sourceSample.sites.map(site => `${site.first.surah}:${site.first.ayah}:${site.first.index}`));
    type Ref = { surah: number; ayah: number; index: number };
    const ref = (word: ReferencedWord): Ref => ({ surah: word.surah, ayah: word.ayah, index: word.index });
    const refKey = (word: ReferencedWord) => `${word.surah}:${word.ayah}:${word.index}`;
    const unresolved: {
      duriSusi: { duriOnly: Ref[]; susiOnly: Ref[]; weak: { duri: Ref; susi: Ref }[] };
      duriHafs: { duriOnly: Ref[]; hafsOnly: Ref[]; weak: { duri: Ref; hafs: Ref }[] };
    } = { duriSusi: { duriOnly: [], susiOnly: [], weak: [] }, duriHafs: { duriOnly: [], hafsOnly: [], weak: [] } };
    for (let surah = 1; surah <= 114; surah++) {
      const dw = d.surahs.get(surah)!, sw = s.surahs.get(surah)!, hw = h.surahs.get(surah)!;
      const ledger = alignThreeEditions(dw, sw, hw);
      const sMatched = ledger.pivot.filter(row => row.susi !== null).length;
      const hMatched = ledger.pivot.filter(row => row.hafs !== null).length;
      expect(ledger.pivot).toHaveLength(dw.length);
      expect(sMatched + ledger.susiOnly.length).toBe(sw.length);
      expect(hMatched + ledger.hafsOnly.length).toBe(hw.length);
      counts.duri += dw.length; counts.susi += sw.length; counts.hafs += hw.length;
      counts.missingSusi += dw.length - sMatched; counts.susiOnly += ledger.susiOnly.length;
      counts.missingHafs += dw.length - hMatched; counts.hafsOnly += ledger.hafsOnly.length;
      counts.weakSusi += ledger.pivot.filter(row => row.susi?.strength === "weak").length;
      counts.weakHafs += ledger.pivot.filter(row => row.hafs?.strength === "weak").length;
      for (const row of ledger.pivot) {
        const dPrint = d.spellings.get(refKey(row.word));
        if (dPrint === undefined) throw new Error("missing Duri print for aligned reference");
        if (row.susi?.strength === "exact") {
          printComparison.exactDuriSusi++;
          const other = s.spellings.get(refKey(row.susi.word));
          if (other === undefined) throw new Error("missing Susi print for aligned reference");
          if (dPrint !== other) printComparison.exactDuriSusiDifferentPrint++;
        }
        if (row.hafs?.strength === "exact") {
          printComparison.exactDuriHafs++;
          const other = h.spellings.get(refKey(row.hafs.word));
          if (other === undefined) throw new Error("missing Hafs print for aligned reference");
          if (dPrint !== other) printComparison.exactDuriHafsDifferentPrint++;
        }
      }
      // Compare print conventions only, after the provisional alignment.
      // These are not rule-selected sites: a mark may have another cause,
      // absent marks may be editorial, and some sound letters are unwritten.
      const sPositions = new Map(sw.map((word, index) => [refKey(word), index]));
      for (let i = 0; i + 1 < ledger.pivot.length; i++) {
        const first = ledger.pivot[i]!, next = ledger.pivot[i + 1]!;
        if (!first.susi || !next.susi) continue;
        const si = sPositions.get(refKey(first.susi.word)), ni = sPositions.get(refKey(next.susi.word));
        if (si === undefined || ni !== si + 1) continue;
        const dSpelling = d.spellings.get(refKey(first.word));
        const sSpelling = s.spellings.get(refKey(first.susi.word));
        const nextSpelling = s.spellings.get(refKey(next.susi.word));
        if (dSpelling === undefined || sSpelling === undefined || nextSpelling === undefined) throw new Error("missing print for adjacent reference");
        const dl = printedLetters(dSpelling).at(-1), sl = printedLetters(sSpelling).at(-1), sn = printedLetters(nextSpelling)[0];
        if (!dl || !sl || !sn || dl.base !== sl.base || !/[\u064e\u064f\u0650]/u.test(dl.marks) ||
            /[\u064e\u064f\u0650]/u.test(sl.marks) || !sn.marks.includes("\u0651")) continue;
        printedMergeCandidates++;
        printMergeCandidates[dl.base] = (printMergeCandidates[dl.base] ?? 0) + 1;
        if (sampleRefs.has(refKey(first.word))) sourceSampleSeen++;
      }
      if (process.env.ABU_AMR_WRITE_RESIDUALS === "1") {
        unresolved.duriSusi.susiOnly.push(...ledger.susiOnly.map(ref));
        unresolved.duriHafs.hafsOnly.push(...ledger.hafsOnly.map(ref));
        for (const row of ledger.pivot) {
          if (!row.susi) unresolved.duriSusi.duriOnly.push(ref(row.word));
          else if (row.susi.strength === "weak") unresolved.duriSusi.weak.push({ duri: ref(row.word), susi: ref(row.susi.word) });
          if (!row.hafs) unresolved.duriHafs.duriOnly.push(ref(row.word));
          else if (row.hafs.strength === "weak") unresolved.duriHafs.weak.push({ duri: ref(row.word), hafs: ref(row.hafs.word) });
        }
      }
    }
    console.info("Skeletal alignment evidence (not explained differences):", counts);
    console.info("Exact skeletal matches with different normalized printed strings (not sound rules):", printComparison);
    console.info("Print-only adjacent merger candidates (not rule-selected sites):", { printedMergeCandidates, sourceSampleSeen, printMergeCandidates });
    if (process.env.ABU_AMR_WRITE_PRINT_COMPARISON === "1") writeFileSync("src/riwayat/abu-amr/exact-print-comparison.json", JSON.stringify({
      status: "Raw normalized print comparison for provisional exact skeletal matches only; print differences include editorial and encoding differences, and identical print can still conceal sound differences. No rules are selected by these counts.",
      counts: printComparison,
    }) + "\n");
    if (process.env.ABU_AMR_WRITE_PRINT_MERGE_CANDIDATES === "1") writeFileSync("src/riwayat/abu-amr/print-merge-candidates.json", JSON.stringify({
      status: "Print comparison only, not a great-idgham census. Provisional alignments and letter-position conventions can miss or add candidates; printed marks do not select a rule.",
      printedMergeCandidates, countsByPrintedFirstLetter: printMergeCandidates, sourceSampleSites: sourceSample.sites.length, sourceSampleSeen,
    }) + "\n");
    if (process.env.ABU_AMR_WRITE_RESIDUALS === "1") {
      writeFileSync("src/riwayat/abu-amr/alignment-residuals.json", JSON.stringify({
        status: "Provisional skeletal matches only; not a list of all unexplained readings. Weak matches and unmatched words require review.",
        referenceIndex: "zero-based per verse among words containing recognised base letters",
        editions: paths,
        counts,
        unresolved,
      }) + "\n");
    }
  }, 120_000);
});
