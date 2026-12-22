/** Verify the reported plural-wāw boundary sites without storing their text.
 * The independent findings file is supplied by the caller, not bundled. */
import { readFileSync } from "node:fs";
import { ALEF, WAW } from "../../src/chars.js";
import { tokenize } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

const findings=process.argv[2];
if(!findings)throw new Error("usage: findings-audit.ts /path/to/findings-run5.md");
const file=readFileSync(findings,"utf8"), section=file.split("## Long vowel the engine reads and the reference does not")[1]?.split("## ")[0];
if(!section)throw new Error("findings file does not contain the expected section");
const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
let checked=0;const conflicts:string[]=[];
for(const match of section.matchAll(/(\d+):(\d+) w(\d+)/g)){
  const [s,a,index]=match.slice(1).map(Number) as [number,number,number];
  const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}),word=tokenize(v.text,{profile:"kfgqpc"}).words[index];
  if(!word)throw new Error(`missing word ${s}:${a}:${index}`);
  const alif=word.letters.at(-1),waw=word.letters.at(-2);
  if(alif?.base!==ALEF||waw?.base!==WAW)continue;
  checked++;
  if(v.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]<=waw.start&&waw.start<x.range[1]))conflicts.push(`${s}:${a}:${index}`);
}
console.log(JSON.stringify({checked,conflicts},null,2));
if(conflicts.length)process.exitCode=1;
