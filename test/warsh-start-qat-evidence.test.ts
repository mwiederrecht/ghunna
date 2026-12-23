import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { restoredInitialQatOnset, restoredQatOnset } from "../src/riwayat/warsh/start-qat.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("recovers the unprinted qaṭʿ vowel from confirmed connected naql evidence", () => {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const source=new Map(CORPUS_LINES.split("\n").map(line => {
    const first=line.indexOf("|"), second=line.indexOf("|",first+1);
    return [line.slice(0,second),line.slice(second+1)] as const;
  }));
  for (const [surah,ayah,index,vowel] of [[2,48,2,"fatha"],[2,160,5,"damma"]] as const) {
    const connected=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ});
    const words=tokenize(connected.text,{profile:"kfgqpc"}).words, before=words[index]!, after=words[index+1]!;
    const original=alignedTanzilWords(corpus,source,surah,ayah)?.[index+1];
    const naql=connected.annotations.find(a => a.rule === "naql" && a.range[0] < after.start && a.range[1] === after.letters[0]?.end);
    expect(naql, `${surah}:${ayah}`).toBeDefined();
    expect(after.letters[0]?.vowel).toBeNull();
    expect(restoredQatOnset(after,original,before,naql)?.vowel, `${surah}:${ayah}`).toBe(vowel);
    expect(restoredQatOnset(after,original,before,undefined)).toBeUndefined();
  }
  for (const [surah,ayah,vowel] of [[2,174,"damma"],[5,98,"damma"],[19,2,"kasra"],[22,37,"damma"]] as const) {
    const verse=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ,startFresh:true});
    const first=tokenize(verse.text,{profile:"kfgqpc"}).words[0]!;
    const original=alignedTanzilWords(corpus,source,surah,ayah)?.[0];
    expect(restoredInitialQatOnset(first,original)?.vowel, `${surah}:${ayah}`).toBe(vowel);
    expect(restoredInitialQatOnset(first,undefined)).toBeUndefined();
  }
});

it.skipIf(!existsSync(path))("restores the original badal when starting on āla after a stop", () => {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const source=new Map(CORPUS_LINES.split("\n").map(line => {
    const first=line.indexOf("|"), second=line.indexOf("|",first+1); return [line.slice(0,second),line.slice(second+1)] as const;
  }));
  // Al-Ghayth, al-Ḥijr, and al-Nashr I, 389: the two-hamzah treatment
  // applies in connection; starting on āla restores its initial hamzah.
  for (const [surah,ayah,index] of [[15,61,2],[54,41,2]] as const) {
    const result=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ,stopAt:index-1});
    const word=tokenize(result.text,{profile:"kfgqpc"}).words[index]!;
    const original=alignedTanzilWords(corpus,source,surah,ayah)?.[index];
    expect.soft(restoredInitialQatOnset(word,original)?.vowel,`${surah}:${ayah}`).toBe("fatha");
    const badal=result.annotations.find(a=>a.rule==="madd-badal" && a.range[0]>=word.start && a.range[1]<=word.end);
    expect.soft(badal?.counts,`${surah}:${ayah}`).toBe(4);
    expect.soft(badal?.confidence,`${surah}:${ayah}`).toBe("certain");
    expect.soft(result.annotations.some(a=>(a.rule==="hamzatayn-kalimatayn" || a.rule==="madd-munfasil") &&
      a.range[0]<word.start && a.range[1]>word.start),`${surah}:${ayah}`).toBe(false);
  }
});

it.skipIf(!existsSync(path))("retains the appropriate length on the other unvowelled initial hamzah forms", () => {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  const source=new Map(CORPUS_LINES.split("\n").map(line => {
    const first=line.indexOf("|"), second=line.indexOf("|",first+1); return [line.slice(0,second),line.slice(second+1)] as const;
  }));
  for (const [surah,ayah] of [[2,284],[18,92],[51,16]] as const) {
    const result=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ,startFresh:true});
    const word=tokenize(result.text,{profile:"kfgqpc"}).words[0]!;
    expect.soft(restoredInitialQatOnset(word,alignedTanzilWords(corpus,source,surah,ayah)?.[0])?.vowel,`${surah}:${ayah}`).toBe("fatha");
    expect.soft(result.annotations.some(a=>a.rule==="madd-badal" && a.range[0]>=word.start && a.range[1]<=word.end),`${surah}:${ayah}`).toBe(true);
  }
  const interrogative=annotateVerse(58,13,{corpus,riwayah:WARSH_AZRAQ,startFresh:true});
  const word=tokenize(interrogative.text,{profile:"kfgqpc"}).words[0]!;
  expect(restoredInitialQatOnset(word,alignedTanzilWords(corpus,source,58,13)?.[0])?.vowel).toBe("fatha");
  expect(interrogative.annotations.some(a=>a.rule==="madd-lazim-kalimi-mukhaffaf" && a.counts===6 && a.range[0]>=word.start && a.range[1]<=word.end)).toBe(true);
});
