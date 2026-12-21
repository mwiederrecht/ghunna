/** Count only the experimental pass; marker coverage is not a correctness verdict. */
import { readFileSync, writeFileSync } from "node:fs";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { OPENINGS, fawatihMadd } from "../../src/riwayat/warsh/fawatih.js";
import { tokenize } from "../../src/tokenizer.js";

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
let articleYaSites = 0;
let nudhurSites = 0;
let nakirSites = 0;
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!;
  const chars = [...text];
  allMaddah += chars.filter((c) => c === "\u0653").length;
  allMeem += chars.filter((c) => c === "\u06e2").length;
  for (const a of annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus }).annotations) {
    if (a.rule === "ya-idafah" && a.citation.lines.includes(407)) articleYaSites++;
    if (a.rule === "ya-zaidah" && a.citation.lines.includes(437) && row.sura_no === 54) nudhurSites++;
    if (a.rule === "ya-zaidah" && a.citation.lines.includes(438) && [22, 34, 35, 67].includes(row.sura_no)) nakirSites++;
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
  for (const a of annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus, mode: "stop" }).annotations) {
    stopTotals[a.rule] = (stopTotals[a.rule] ?? 0) + 1;
  }
}
const openingSurahs = Object.keys(OPENINGS).map(Number);
const recognized = openingSurahs.filter((surah) => {
  const text = corpus.get(surah, 1);
  return text !== undefined && fawatihMadd(tokenize(text, { profile: "kfgqpc" }), { riwayah: WARSH_AZRAQ, verseRef: { surah, ayah: 1 } }).length > 0;
}).length;
if (openingSurahs.length !== 29 || recognized !== 29) throw new Error(`fawātiḥ sanity check: ${recognized} of ${openingSurahs.length}, expected 29`);
if (articleYaSites !== 14) throw new Error(`first-person yāʾ before the article: ${articleYaSites}, expected 14`);
if (nudhurSites !== 6 || nakirSites !== 4) throw new Error(`additional-yāʾ sanity check: nudhur ${nudhurSites}/6, nakir ${nakirSites}/4`);
const rules = [...new Set([...Object.keys(totals), ...Object.keys(stopTotals)])].sort();
const report = `# Warsh annotation census\n\n` +
  `Generated with \`node --import tsx tools/riwayat/census.ts\` from ${corpus.size} caller-supplied KFGQPC Warsh v10 verses, using the Madani verse count and the default parameter choices. Counts are emitted annotations, not independently established rule totals; overlapping annotations are counted separately. The source text is not reproduced here.\n\n` +
  `Sanity checks identify opening-letter annotations in all 29 sūrahs with fawātiḥ (Shāṭibiyyah 176–178), all 14 first-person yāʾāt before the definite article (407–410), all six *nudhurī* sites (437), and all four *nakīrī* sites (438). These check coverage, not the individual recitations.\n\n` +
  `| Rule | Continue | Stop at verse end |\n| --- | ---: | ---: |\n` +
  rules.map((r) => `| ${r} | ${totals[r] ?? 0} | ${stopTotals[r] ?? 0} |`).join("\n") +
  `\n\nThe text contains ${allMaddah} maddah signs and ${allMeem} small mīm signs. Among continuation annotations, ${maddAnnotated} are marked as muttaṣil (${maddMarked} overlap a maddah), and ${iqlabAnnotated} are iqlāb (${iqlabMarked} overlap a small mīm). ` +
  `These overlap figures are diagnostics, not precision or recall. The full mark audit and limitations are in [RESIDUE-WARSH.md](../RESIDUE-WARSH.md).\n`;
if (process.argv.includes("--write")) writeFileSync("reports/warsh-census.md", report);
console.log(JSON.stringify({ verses: corpus.size, openingSurahs: recognized, articleYaSites, nudhurSites, nakirSites, totals, stopTotals, maddAnnotated, maddMarked, allMaddah, iqlabAnnotated, iqlabMarked, allMeem }, null, 2));
