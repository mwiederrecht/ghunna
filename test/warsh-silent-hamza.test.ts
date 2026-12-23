import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA_FAMILY } from "../src/chars.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const refs = [[3,144,75],[21,34,56],[6,35,182],[7,102,81],[10,75,75],[10,83,97],
  [11,97,24],[23,47,24],[28,32,177],[43,45,69],[7,145,160],[21,37,35],[51,47,29],[68,6,2]] as const;

it.skipIf(!existsSync(path))("puts each disputed silence on the unpronounced written seat, not the hamzah", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for (const [s, n, oldStart] of refs) {
    const v = annotateVerse(s,n,{riwayah:WARSH_AZRAQ,corpus});
    const word = tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=oldStart&&oldStart<w.end)!;
    const hamza = word.letters.find(l=>HAMZA_FAMILY.has(l.base))!;
    const silent = v.annotations.find(a=>a.rule==="silent"&&a.derivation.includes("al-Nashr")&&a.range[0]>=word.start&&a.range[1]<=word.end)!;
    expect(silent,`${s}:${n}`).toBeDefined();
    expect(silent.range[0] <= hamza.start && hamza.start < silent.range[1],`${s}:${n} sounded hamzah`).toBe(false);
    expect(silent.derivation).toContain("al-Nashr");
  }
});

it.skipIf(!existsSync(path))("does not turn the extra yāʾ of nabaʾi into a long vowel at the stop", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const v = annotateVerse(6,35,{riwayah:WARSH_AZRAQ,corpus});
  const word = tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=182&&182<w.end)!;
  const stopped = annotateVerse(6,35,{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index});
  const hamza = word.letters.find(l=>HAMZA_FAMILY.has(l.base))!;
  const extraYa = word.letters.at(-1)!;
  expect(stopped.annotations.some(a=>a.rule==="silent"&&a.range[0]<=hamza.start&&hamza.start<a.range[1])).toBe(false);
  expect(stopped.annotations.some(a=>a.rule==="silent"&&a.range[0]===extraYa.start)).toBe(true);
  expect(stopped.annotations.filter(a=>a.rule.startsWith("madd-")&&a.range[0]>=word.start&&a.range[1]<=word.end)).toEqual([]);
});

it.skipIf(!existsSync(path))("never hides a pronounced written hamzah under a silent range across the corpus", () => {
  const rows: Array<{sura_no:number;aya_no:number}> = JSON.parse(readFileSync(path,"utf8"));
  const corpus = loadRiwayahCorpus(rows), conflicts: string[] = [];
  for (const row of rows) for (const mode of ["continue", "stop", "both"] as const) {
    const v = annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus,mode});
    const letters = tokenize(v.text,{profile:"kfgqpc"}).words.flatMap(w=>w.letters);
    for (const a of v.annotations.filter(x=>x.rule==="silent")) for (const h of letters) {
      if (!HAMZA_FAMILY.has(h.base) || !(a.range[0] <= h.start && h.start < a.range[1])) continue;
      const explicitlyDropped = /naql|hamzah[^.;]*(?:omitted|dropped|deleted|elided)|(?:omitted|dropped|deleted|elided)[^.;]*hamzah/iu.test(a.derivation);
      const treatment = v.annotations.some(x=>x.rule==="naql"&&x.range[0]<=h.start&&h.start<x.range[1]);
      if (!explicitlyDropped && !treatment && conflicts.length < 50) conflicts.push(`${row.sura_no}:${row.aya_no}/${mode}@${h.start}: ${a.derivation}`);
    }
  }
  expect(conflicts).toEqual([]);
},180_000);
