/** Compare complete annotation signatures against an archived worktree.
 * Writes reference/offset/rule samples, without reproducing corpus text. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import type { Annotation } from "../../src/annotation.js";
const base = resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("usage: compare-warsh.ts /path/to/baseline");
const requestedMode = process.argv.includes("--both") ? "both" as const : process.argv.includes("--stop") ? "stop" as const : "continue" as const;
const firstWordStop = process.argv.includes("--first-word-stop");
const startFresh = process.argv.includes("--start-fresh");
const oldVerse = await import(pathToFileURL(resolve(base, "src/verse.ts")).href);
const oldParams = await import(pathToFileURL(resolve(base, "src/riwayah.ts")).href);
const currentIndex=process.argv.indexOf("--current");
if(currentIndex>=0&&!process.argv[currentIndex+1])throw new Error("--current needs an archive path");
const other=currentIndex<0?undefined:resolve(process.argv[currentIndex+1]!);
const targetVerse=other?await import(pathToFileURL(resolve(other,"src/verse.ts")).href):{annotateVerse};
const targetParams=other?await import(pathToFileURL(resolve(other,"src/riwayah.ts")).href):{WARSH_AZRAQ};
const rows: {sura_no:number; aya_no:number}[] = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
const corpus = loadRiwayahCorpus(rows);
const added: Record<string, number> = {}, removed: Record<string, number> = {};
const addedSample: string[] = [], removedSample: string[] = [];
const addedByRule: Record<string, string[]> = {}, removedByRule: Record<string, string[]> = {};
const gainedPositions: Record<string, number> = {}, lostPositions: Record<string, number> = {};
const gainedSamples: Record<string, string[]> = {}, lostSamples: Record<string, string[]> = {};
let changedVerses = 0;
const signature = (a: Annotation) => JSON.stringify(a);
for (const [index, row] of rows.entries()) {
  const options = { corpus, mode: requestedMode, ...(firstWordStop ? { stopAt: 0 } : {}), ...(startFresh ? { startFresh: true } : {}) };
  const before: Annotation[] = oldVerse.annotateVerse(row.sura_no, row.aya_no, { ...options, riwayah: oldParams.WARSH_AZRAQ }).annotations;
  const after:Annotation[] = targetVerse.annotateVerse(row.sura_no, row.aya_no, { ...options, riwayah: targetParams.WARSH_AZRAQ }).annotations;
  const oldSet = new Set(before.map(signature)), newSet = new Set(after.map(signature));
  const plus = after.filter(a => !oldSet.has(signature(a))), minus = before.filter(a => !newSet.has(signature(a)));
  if (plus.length || minus.length) changedVerses++;
  const position = (a: Annotation) => `${a.rule}|${a.range[0]}|${a.range[1]}`;
  const beforePositions = new Set(before.map(position)), afterPositions = new Set(after.map(position));
  for (const [items, set, counts, samples] of [[after, beforePositions, gainedPositions, gainedSamples], [before, afterPositions, lostPositions, lostSamples]] as const)
    for (const a of items) if (!set.has(position(a))) {
      counts[a.rule] = (counts[a.rule] ?? 0) + 1;
      const sample = samples[a.rule] ?? []; if (sample.length < 100) sample.push(`${row.sura_no}:${row.aya_no}@${a.range[0]} ${a.rule}`); samples[a.rule] = sample;
    }
  for (const [items, counts, sample, byRule] of [[plus, added, addedSample, addedByRule], [minus, removed, removedSample, removedByRule]] as const)
    for (const a of items) {
      const ref = `${row.sura_no}:${row.aya_no}@${a.range[0]} ${a.rule} ${a.appliesIn ?? "all"}`;
      counts[a.rule] = (counts[a.rule] ?? 0) + 1; if (sample.length < 40) sample.push(ref);
      const perRule = byRule[a.rule] ?? []; if (perRule.length < 20) perRule.push(ref); byRule[a.rule] = perRule;
    }
  if (index % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
}
console.log(JSON.stringify({ verses: rows.length, changedVerses, added, removed, addedSample, removedSample, addedByRule, removedByRule, gainedPositions, lostPositions, gainedSamples, lostSamples }, null, 2));
