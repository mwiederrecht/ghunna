/** Count only the experimental pass; marker coverage is not a correctness verdict. */
import { readFileSync } from "node:fs";
import { annotate } from "../../src/engine.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";

const rows: Array<{ sura_no: number; aya_no: number }> = JSON.parse(
  readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")
);
const corpus = loadRiwayahCorpus(rows);
const totals: Record<string, number> = {};
const stopTotals: Record<string, number> = {};
let maddAnnotated = 0;
let maddMarked = 0;
let iqlabAnnotated = 0;
let iqlabMarked = 0;
let allMaddah = 0;
let allMeem = 0;
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!;
  const chars = [...text];
  allMaddah += chars.filter((c) => c === "\u0653").length;
  allMeem += chars.filter((c) => c === "\u06e2").length;
  for (const a of annotate(text, { riwayah: WARSH_AZRAQ })) {
    totals[a.rule] = (totals[a.rule] ?? 0) + 1;
    if (a.rule === "madd-muttasil") {
      maddAnnotated++;
      if (chars.slice(a.range[0], a.range[1]).includes("\u0653")) maddMarked++;
    }
    if (a.rule === "iqlab") {
      iqlabAnnotated++;
      if (chars.slice(a.range[0], a.range[1]).includes("\u06e2")) iqlabMarked++;
    }
  }
  for (const a of annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" })) {
    stopTotals[a.rule] = (stopTotals[a.rule] ?? 0) + 1;
  }
}
console.log(JSON.stringify({ verses: corpus.size, totals, stopTotals, maddAnnotated, maddMarked, allMaddah, iqlabAnnotated, iqlabMarked, allMeem }, null, 2));
