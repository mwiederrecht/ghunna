/** Compare madd spans confined to a classified seat against a source archive.
 * The report contains references and offsets, never licensed verse text. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../../src/tokenizer.js";
import { letterLedger,lengthConfinedToSeat } from "./letter-ledger.js";

const base=process.argv[2];
if(!base)throw new Error("usage: seat-regression.ts /path/to/source-archive");
const oldVerse=await import(pathToFileURL(resolve(base,"src/verse.ts")).href);
const oldParams=await import(pathToFileURL(resolve(base,"src/riwayah.ts")).href);
const rows:Array<{sura_no:number;aya_no:number;aya_text:string}>=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
const corpus=loadRiwayahCorpus(rows),ledger=await letterLedger();
const seats=["naql-hamzah-seat","seat-of-written-long-alif","tanwin-alif-seat","separator-alif","dropped-madd-before-wasl-candidate"];
const before:Array<{ref:string;offset:number;kind:string;rule:string}>=[],after:typeof before=[];
for(const mode of ["continue","stop"] as const)for(const [index,row] of rows.entries()){
  const ref=`${row.sura_no}:${row.aya_no}:${mode}`,offsets=new Map<number,string>();
  for(const kind of seats)for(const offset of ledger.locations[kind]?.[ref]??[])offsets.set(offset,kind);
  if(!offsets.size)continue;
  const previous=oldVerse.annotateVerse(row.sura_no,row.aya_no,{riwayah:oldParams.WARSH_AZRAQ,corpus,mode});
  const current=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus,mode});
  for(const word of tokenize(current.text,{profile:"kfgqpc"}).words)for(const letter of word.letters){
    const kind=offsets.get(letter.start);if(!kind)continue;
    for(const [annotations,issues] of [[previous.annotations,before],[current.annotations,after]] as const)
      for(const a of annotations)if(lengthConfinedToSeat(a,letter.start,letter.end))issues.push({ref,offset:letter.start,kind,rule:a.rule});
  }
  if(index%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
}
console.log(JSON.stringify({before:before.length,after:after.length,beforeSites:before,afterSites:after},null,2));
if(after.length)process.exitCode=1;
