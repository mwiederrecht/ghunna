/** Read the whole text of Shuʿbah in every way it can be recited, joined and
 * stopped, with a stop on every word and a fresh start on every word:
 *   node --import tsx tools/riwayat/shubah-audit.ts [SHARD/SHARDS]
 * It reports words without a reading, errors, long vowels without exactly one
 * length and sounded letters marked silent. No corpus text is written out. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { SHUBAH } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import type { SharedAnnotateOptions } from "../../src/riwayat/common/core.js";
import type { Reading } from "../../src/riwayat/common/phonology.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { annotateWithProfile } from "../../src/riwayat/common/core.js";
import { SHUBAH_PROFILE } from "../../src/riwayat/shubah/engine.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);
const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const second = line.indexOf("|", line.indexOf("|") + 1);
  return [line.slice(0, second), line.slice(second + 1)] as const;
}));
const [shard, shards] = (process.argv[2] ?? "0/1").split("/").map(Number) as [number, number];
const problems = new Map<string, { count: number; first: string[] }>();
const report = (what: string, where: string) => {
  const known = problems.get(what) ?? { count: 0, first: [] };
  known.count++; if (known.first.length < 12 && !known.first.includes(where)) known.first.push(where);
  problems.set(what, known);
};
let reading: Reading | undefined;
/** The profile itself, with the final sounds kept for the checks. */
const profile = { ...SHUBAH_PROFILE, passes: [...SHUBAH_PROFILE.passes, (r: Reading) => { reading = r; return []; }] };
let readings = 0, entries = 0;
const aligned = (surah: number, ayah: number) => alignedTanzilWords(corpus, source, surah, ayah, true);
for (const { sura_no: surah, aya_no: ayah } of rows.filter((_, i) => i % shards === shard)) {
  const text = corpus.get(surah, ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
  const next = corpus.get(surah, ayah + 1), previous = ayah > 1 ? corpus.get(surah, ayah - 1) : undefined;
  const base: SharedAnnotateOptions = { riwayah: SHUBAH, verseRef: { surah, ayah }, alignedSourceWords: aligned(surah, ayah)!,
    ...(next ? { followingText: next, alignedFollowingWords: aligned(surah, ayah + 1)! } : surah < 114 ? { nextSurah: surah + 1 } : {}),
    ...(previous ? { precedingText: previous, alignedPrecedingWords: aligned(surah, ayah - 1)! } : {}) };
  const ways: SharedAnnotateOptions[] = [{ mode: "continue" }, { mode: "stop" }, { startFresh: true }];
  tokens.words.forEach((_, i) => { if (i + 1 < tokens.words.length) ways.push({ stopAt: i }); });
  for (const way of ways) {
    const where = `${surah}:${ayah}${way.stopAt === undefined ? "" : `:${way.stopAt}`}${way.mode === "stop" ? " stop" : way.startFresh ? " fresh" : ""}`;
    try {
      const found = annotateWithProfile(tokens, { ...base, ...way }, profile);
      readings++; entries += found.length;
      for (const item of reading!.items) {
        if (!("origin" in item)) continue;
        const at = `${where} word ${item.origin.word} letter ${item.origin.letter}`;
        if (item.kind === "unresolved") report(`unresolved: ${item.reason}`, at);
        if (item.kind === "omitted" || item.kind === "unresolved") continue;
        const [start, end] = item.origin.range;
        if (item.kind === "vowel" && item.length === "long") {
          const lengths = found.filter((a) => a.rule.startsWith("madd-") && (a.range[0] === start || a.rule === "madd-iwad" && a.range[0] <= start && a.range[1] >= end));
          if (lengths.length !== 1) report(`${lengths.length} lengths: ${lengths.map((a) => a.rule).join("+")}`, at);
          else if (typeof lengths[0]!.counts !== "number") report("a length without a number", at);
        }
        if (found.some((a) => a.rule === "silent" && a.range[0] === start && !(item.kind === "consonant" && item.sourceBase === 0x0635))) report(`a sounded ${item.kind} marked silent`, at);
      }
      for (const a of found) {
        if (a.range[0] < 0 || a.range[1] <= a.range[0] || a.range[1] > [...text].length) report("a range outside the verse", where);
        if (a.wajh && !a.wajh.options.includes(a.wajh.selected)) report(`${a.rule}: the selected way is not among its options`, where);
      }
      if (new Set(found.map((a) => `${a.rule} ${a.range}`)).size !== found.length) {
        const seen = new Set<string>();
        for (const a of found) { const key = `${a.rule} ${a.range}`; if (seen.has(key)) report(`${a.rule} twice on one place`, where); seen.add(key); }
      }
    } catch (error) { report(String(error), where); }
  }
}
console.log(JSON.stringify({ readings, entries, problems: Object.fromEntries([...problems].sort((a, b) => b[1].count - a[1].count)) }, null, 1));
