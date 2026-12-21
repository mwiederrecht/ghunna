/** Compare serialized Ḥafṣ results, including property order, against an
 * extracted baseline checkout. Run with node --import tsx; this never writes
 * the checkout or the corpus. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { annotateVerse, type AnnotateVerseOptions } from "../../src/verse.js";

const baselinePath = process.argv[2];
if (!baselinePath) throw new Error("usage: node --import tsx tools/riwayat/compare-hafs.ts BASELINE_CHECKOUT");
const baseline = await import(pathToFileURL(join(resolve(baselinePath), "src/verse.ts")).href) as typeof import("../../src/verse.js");
const options: AnnotateVerseOptions[] = [{}, { mode: "stop" }, { mode: "both" }, { stopAt: 0 }, { startFresh: true }];
const rows = readFileSync("vendor/quran-uthmani-current.txt", "utf8").trim().split("\n");
const oldHash = createHash("sha256"), newHash = createHash("sha256"), mismatches: string[] = [];
let records = 0;
for (const row of rows) {
  if (!/^\d+\|\d+\|/u.test(row)) continue;
  const [surah, ayah] = row.split("|").map(Number);
  for (const opts of options) {
    const oldResult = JSON.stringify(baseline.annotateVerse(surah!, ayah!, opts));
    const newResult = JSON.stringify(annotateVerse(surah!, ayah!, opts));
    oldHash.update(oldResult + "\n"); newHash.update(newResult + "\n"); records++;
    if (oldResult !== newResult && mismatches.length < 10) mismatches.push(`${surah}:${ayah} ${JSON.stringify(opts)}`);
  }
}
console.log(JSON.stringify({ records, mismatches, baselineSha256: oldHash.digest("hex"), currentSha256: newHash.digest("hex") }, null, 2));
if (mismatches.length) process.exitCode = 1;
