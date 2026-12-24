/** Aggregate why independently aligned Qālūn words remain unresolved. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const row of CORPUS_LINES.split("\n")) {
  if (!row) continue;
  const i = row.indexOf("|"), j = row.indexOf("|", i + 1);
  source.set(row.slice(0, j), row.slice(j + 1));
}
const counts = new Map<string, number>(), examples = new Map<string, string[]>();
const exampleLimit = process.argv.includes("--expanded") ? 100 : 3;
const filter = process.argv.find((arg) => arg.startsWith("--filter="))?.slice("--filter=".length);
const hex = (n: number | undefined) => n === undefined ? "-" : n.toString(16);
for (const row of rows) {
  const text = corpus.get(row.sura_no, row.aya_no)!, target = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const reading = qalunReading(text, readingInput(target, boundariesFor(target, {}, "continue")),
    { ...(aligned ? { alignedSourceWords: aligned } : {}), verseRef: { surah: row.sura_no, ayah: row.aya_no } });
  const unresolved = new Map<number, string>();
  for (const item of reading.items) if (item.kind === "unresolved") unresolved.set(item.origin.word, item.reason);
  for (const [index, reason] of unresolved) {
    const a = target.words[index]!, b = aligned?.[index];
    let detail = reason;
    if (b && a.letters.length === b.letters.length) {
      const changes: string[] = [];
      for (let i = 0; i < a.letters.length; i++) {
        const x = a.letters[i]!, y = b.letters[i]!;
        if (x.base !== y.base) changes.push(`base:${hex(x.base)}/${hex(y.base)}`);
        if (x.vowel !== y.vowel) changes.push(`vowel:${x.vowel ?? "-"}/${y.vowel ?? "-"}@${hex(x.base)}`);
        if (x.tanwin !== y.tanwin) changes.push(`tanwin:${x.tanwin ?? "-"}/${y.tanwin ?? "-"}@${hex(x.base)}`);
        if (x.shadda !== y.shadda) changes.push(`shadda:${Number(x.shadda)}/${Number(y.shadda)}@${hex(x.base)}`);
      }
      detail += `|${changes.join(",")}`;
    } else if (b) detail += `|length:${a.letters.length}/${b.letters.length}`;
    counts.set(detail, (counts.get(detail) ?? 0) + 1);
    const refs = examples.get(detail) ?? [];
    if (refs.length < exampleLimit) {
      const chars = [...text], next = target.words[index + 1];
      refs.push(`${row.sura_no}:${row.aya_no}:${index}${process.argv.includes("--words") ? ` ${chars.slice(a.start, a.end).join("")} ${next ? chars.slice(next.start, next.end).join("") : ""}` : ""}`);
    }
    examples.set(detail, refs);
  }
}
console.log(JSON.stringify([...counts].filter(([pattern]) => !filter || pattern.includes(filter)).sort((a, b) => b[1] - a[1]).slice(0, 25)
  .map(([pattern, count]) => ({ pattern, count, examples: examples.get(pattern) })), null, 2));
