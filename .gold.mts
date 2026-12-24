// Usage: npx tsx <this> <repo dir> <out file>. Annotates all 6236 Hafs verses in every mode, writes one hash per verse+mode.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const repo = process.argv[2]!, out = process.argv[3]!;
const m = await import(pathToFileURL(repo + "/src/index.ts").href);
const base=readFileSync(out,"utf8").trim().split("\n");let nrec=0,diffs=0;
let n = 0;
for (let s = 1; s <= 114; s++) for (let a = 1; ; a++) {
  let text: string; try { text = m.getVerseText(s, a); } catch { break; }
  for (const opts of [{}, { mode: "stop" }, { mode: "both" }, { startFresh: true }, { mode: "both", startFresh: true }]) {
    const r = m.annotateVerse(s, a, opts);
    if(base[nrec++]!==(`${s}:${a} ${JSON.stringify(opts)} ${createHash("sha256").update(JSON.stringify(r)).digest("hex")}`))diffs++;
  }
  n++;
}
console.log({n,nrec,diffs,expected:base.length})
if(diffs||nrec!==base.length)process.exitCode=1
