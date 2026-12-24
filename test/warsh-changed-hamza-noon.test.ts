import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { isSakin, tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { BEH, HAMZA_FAMILY, IKHFA_LETTERS, LAM_REH, NOON, THROAT_LETTERS, YANMU } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("applies ikhfāʾ after the changed second hamzah, and stops it at the boundary", () => {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for (const [s,a,index] of [[2,30,12],[26,187,5],[5,103,7],[22,63,16]] as const) {
    const joined=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const word=tokenize(joined.text,{profile:"kfgqpc"}).words[index]!;
    const noon=word.letters.at(-1)!;
    const matching=(x:typeof joined.annotations[number]) => x.rule === "ikhfa-haqiqi" && x.range[0] === noon.start;
    expect(joined.annotations.filter(matching),`${s}:${a}`).toHaveLength(1);
    expect(joined.annotations.find(matching)?.citation.lines).toContain(290);
    expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index}).annotations.some(matching),`${s}:${a} stop`).toBe(false);
    // Restarting on this word changes its initial hamzah but does not change
    // the final nūn's junction with the next word.
    expect(annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index-1}).annotations.some(matching),`${s}:${a} restart`).toBe(true);
  }
});

it.skipIf(!existsSync(path))("checks every detected changed-hamzah nūn junction in the corpus", async () => {
  const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync(path,"utf8"));
  const corpus=loadRiwayahCorpus(rows), counts=new Map<string,number>(), missing:string[]=[];
  for (const [i,row] of rows.entries()) {
    const v=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus});
    const words=tokenize(v.text,{profile:"kfgqpc"}).words;
    for (const pair of v.annotations.filter(x=>x.rule==="hamzatayn-kalimatayn")) {
      const word=words.find(w=>w.letters[0]?.end===pair.range[1]);
      const noon=word?.letters.at(-1), next=word && words[word.index+1]?.letters[0];
      if (!noon || noon.base!==NOON || !isSakin(noon) || !next) continue;
      const rule=THROAT_LETTERS.has(next.base)||HAMZA_FAMILY.has(next.base)?"izhar-halqi":
        YANMU.has(next.base)?"idgham-bighunnah":LAM_REH.has(next.base)?"idgham-bila-ghunnah":
        next.base===BEH?"iqlab":IKHFA_LETTERS.has(next.base)?"ikhfa-haqiqi":undefined;
      if (!rule) continue;
      counts.set(rule,(counts.get(rule)??0)+1);
      if (!v.annotations.some(x=>x.rule===rule&&x.range[0]===noon.start&&x.range[1]===next.end))
        missing.push(`${row.sura_no}:${row.aya_no}@${noon.start} ${rule}`);
    }
    if (i%200===199) await new Promise<void>(resolve=>setImmediate(resolve));
  }
  expect(counts.get("ikhfa-haqiqi")).toBeGreaterThanOrEqual(4);
  expect(missing).toEqual([]);
},180_000);

it("partitions a source-identified unvocalized word before every nūn letter group", () => {
  // Synthetic letters, not a verse: an original qaṭʿ hamzah with kasrah,
  // followed by nūn; the written target has an unvocalized initial alif.
  const original=tokenize(String.fromCodePoint(0x625,0x650,0x646,0x652)).words[0]!;
  const rows = [
    ["izhar-halqi",[0x647,0x639,0x62d]],
    ["idgham-bighunnah",[0x64a,0x646,0x645]],
    ["idgham-bila-ghunnah",[0x644,0x631]], // The group contains only lām and rāʾ.
    ["iqlab",[0x628]], // Only bāʾ triggers iqlāb.
    ["ikhfa-haqiqi",[0x643,0x62a,0x642]],
  ] as const;
  for (const [rule,letters] of rows) for (const letter of letters) {
    const target=String.fromCodePoint(0x627,0x646,0x20,letter,0x64e);
    const opts={riwayah:WARSH_AZRAQ,alignedSourceWords:[original,undefined]};
    expect(annotate(target,opts).some(x=>x.rule===rule),`${rule} U+${letter.toString(16)}`).toBe(true);
    expect(annotate(target,{...opts,stopAt:0}).some(x=>x.rule===rule),`${rule} stop`).toBe(false);
    // Without the original hamzah or a changed-hamzah annotation, this
    // wholly unvocalized word remains unclassified rather than guessed.
    expect(annotate(target,{riwayah:WARSH_AZRAQ}).some(x=>x.rule===rule),`${rule} near miss`).toBe(false);
  }
});
