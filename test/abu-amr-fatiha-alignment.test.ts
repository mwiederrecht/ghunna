import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter, Word } from "../src/tokenizer.js";
import { alignmentLedger, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";
import { EXPLAINED_HAFS_ONLY } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");
const words = (text: string) => text.replace(/[\s\u00a0]+[\u0660-\u0669]+\s*$/u, "").split(/[\s\u00a0]+/u).filter(w => /[\u0621-\u064a]/u.test(w));

/** The same private skeletal reader used by the raw alignment audit. */
function readFatiha(rows: readonly Row[]): ReferencedWord[] {
  const out: ReferencedWord[] = [];
  for (const row of rows.filter(r => (r.sura_no ?? r.sora) === 1)) {
    let index = 0;
    for (const spelling of words(row.aya_text)) {
      const letters: Letter[] = [];
      let pos = 0;
      const add = (base: number) => letters.push({ base, start: pos, end: pos + 1, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] });
      for (const ch of spelling) {
        const cp = ch.codePointAt(0)!;
        if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); }
        else if (cp === 0x066e) add(YEH_HAMZA);
        else if (BASE_LETTERS.has(cp)) add(cp);
        pos++;
      }
      if (!letters.length) continue;
      const word: Word = { letters, start: 0, end: pos, index };
      out.push({ surah: 1, ayah: row.aya_no, index: index++, word });
    }
  }
  return out;
}

describe.skipIf(paths.some(path => !existsSync(path)))("Fatiha edition alignment", () => {
  it("explains the four Hafs-only basmala words without inventing source words", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    for (const rows of editions.slice(0, 2)) {
      const first = rows.find(r => (r.sura_no ?? r.sora) === 1 && r.aya_no === 1)!;
      expect(key(words(first.aya_text)[0]!)).toBe("الحمد");
    }
    const firstHafs = editions[2]!.find(r => r.sora === 1 && r.aya_no === 1)!;
    expect(words(firstHafs.aya_text).map(key)).toEqual(["بسم", "الله", "الرحمن", "الرحيم"]);
    expect(EXPLAINED_HAFS_ONLY.map(entry => entry.hafs)).toEqual([[1,1,0], [1,1,1], [1,1,2], [1,1,3]]);
    expect(SELECTED_USUL.find(entry => entry.id === "surah-start-basmala")).toMatchObject({ lines: [106], duri: ["basmala"], susi: ["basmala"] });
  });
  it("shows the malik/malik sound difference hidden by an exact skeleton", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    const targets = editions.map((rows, i) => rows.find(r => (r.sura_no ?? r.sora) === 1 && r.aya_no === (i === 2 ? 4 : 3))!);
    const spellings = targets.map(row => words(row.aya_text)[0]!);
    expect(spellings.map(key)).toEqual(["ملك", "ملك", "ملك"]);
    expect(spellings[0]!.includes("\u0670")).toBe(false);
    expect(spellings[1]!.includes("\u0670")).toBe(false);
    expect(spellings[2]!.includes("\u0670")).toBe(true);
    expect(SELECTED_FARSH.find(entry => entry.id === "maliki-yawm-al-din")?.lines).toEqual([108, 109]);
    const match = alignmentLedger(readFatiha(editions[0]!), readFatiha(editions[2]!)).find(row => row.kind !== "source-only" && row.target.ayah === 3 && row.target.index === 0);
    expect(match).toMatchObject({ kind: "match", strength: "exact", source: { surah: 1, ayah: 4, index: 0 } });
  });
});
