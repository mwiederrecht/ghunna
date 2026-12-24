/** Each verse end joined to the next verse: one label for one meeting. */
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { isSakin, tokenize } from "../src/tokenizer.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const JUNCTION = ["iqlab", "ikhfa-haqiqi", "izhar-halqi", "idgham-bighunnah", "idgham-bila-ghunnah", "naql", "ikhfa-shafawi", "idgham-shafawi", "izhar-shafawi"];

it.skipIf(!existsSync(path))("labels the meeting of two verses once, on the letter which carries the tanwīn (290)", () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows as never), twice: string[] = [], misplaced: string[] = [];
  const found: string[] = [], expected: string[] = [];
  const tanzil = new Map(CORPUS_LINES.split("\n").map(line => { const [s, a, text] = line.split("|"); return [`${s}|${a}`, text!] as const; }));
  for (const { sura_no: s, aya_no: a } of rows) {
    const letters = tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words.at(-1)!.letters;
    const last = letters.at(-1)!, before = letters.at(-2);
    // Fatḥ tanwīn stands on the final alif or on the letter before it.
    const carrier = last.tanwin || last.vowel || !before?.tanwin ? last : before;
    // The Ḥafṣ text of the same words says where a tanwīn or a sākin nūn meets bāʾ.
    const source = alignedTanzilWords(corpus, tanzil, s, a)?.at(-1)?.letters, end = source?.at(-1), prior = source?.at(-2);
    const next = corpus.get(s, a + 1);
    if (next && next.trimStart().startsWith("ب") && end && (end.tanwin || [0x0627, 0x0649].includes(end.base) && prior?.tanwin || end.base === 0x0646 && isSakin(end)))
      expected.push(`${s}:${a}`);
    for (const mode of ["continue", "both"] as const) {
      const ending = annotateVerse(s, a, { corpus, riwayah: WARSH_AZRAQ, mode }).annotations
        .filter(x => JUNCTION.includes(x.rule) && x.range[1] > (before ?? last).start && x.derivation.includes("following verse"));
      if (ending.length > 1) twice.push(`${s}:${a} ${mode} ${ending.map(x => x.rule)}`);
      for (const x of ending) if (x.rule === "iqlab") {
        if (mode === "continue") found.push(`${s}:${a}`);
        if (x.range[0] !== carrier.start) misplaced.push(`${s}:${a} ${mode}`);
      }
    }
  }
  expect(twice).toEqual([]);
  expect(misplaced).toEqual([]);
  expect(found).toEqual(expected);
  expect(found).toEqual(expect.arrayContaining(["4:136", "4:156", "25:10", "48:11"]));
}, 120_000);
