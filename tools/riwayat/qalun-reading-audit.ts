/** Audit the conservative Qālūn reader against the supplied local corpus. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";
import { qalunAnaReading } from "../../src/riwayat/qalun/ana.js";
import { QALUN } from "../../src/riwayah.js";

const path = "vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json";
const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
  source.set(line.slice(0, second), line.slice(second + 1));
}
const started = Date.now(), reasons = new Map<string, number>(), examples = new Map<string, string[]>();
const anaEvidence = new Map<string, number>();
const allStops = process.argv.includes("--all-stops");
const listUnresolved = process.argv.includes("--list");
const unresolved: Array<{ mode: string; ref: string; word: number; reason: string; range: readonly [number, number] }> = [];
const missing = new Set<string>();
let words = 0, resolvedWords = 0, readings = 0, zeroInvariantVerses = 0;
for (const row of rows) {
  const ref = `${row.sura_no}:${row.aya_no}`, text = corpus.get(row.sura_no, row.aya_no)!;
  const tokens = tokenize(text, { profile: "kfgqpc" });
  const aligned = alignedTanzilWords(corpus, source, row.sura_no, row.aya_no);
  const opts = aligned ? { alignedSourceWords: aligned, verseRef: { surah: row.sura_no, ayah: row.aya_no } } : { verseRef: { surah: row.sura_no, ayah: row.aya_no } };
  words += tokens.words.length;
  const variants: Array<readonly ["continue" | "stop", { startFresh?: boolean; stopAt?: number }]> =
    [["continue", {}], ["stop", {}], ["continue", { startFresh: true }]];
  if (allStops) for (let word = 0; word + 1 < tokens.words.length; word++) variants.push(["continue", { stopAt: word }]);
  for (const [mode, boundaries] of variants) {
    const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, boundaries, mode)), opts);
    const covered = new Set<string>(), unknownWords = new Map<number, string>();
    for (const item of reading.items) {
      if (!("origin" in item)) continue;
      const { word, letter, range } = item.origin, sourceLetter = tokens.words[word]?.letters[letter];
      if (!sourceLetter || sourceLetter.start !== range[0] || sourceLetter.end !== range[1]) throw new Error(`Invalid origin at ${ref}`);
      covered.add(`${word}:${letter}`);
      if (item.kind === "unresolved") unknownWords.set(word, item.reason);
    }
    if (covered.size !== tokens.words.reduce((n, word) => n + word.letters.length, 0)) throw new Error(`Missing source origin at ${ref}`);
    if (mode === "continue" && !Object.keys(boundaries).length) {
      const raw = readingInput(tokens, boundariesFor(tokens, {}, "continue"));
      const altered = raw.map((item) => item.kind === "position" ? { ...item, position: { ...item.position, silent: "always" as const } } : item);
      if (JSON.stringify(qalunReading(text, altered, opts)) !== JSON.stringify(reading)) throw new Error(`Printed zero affected the reading at ${ref}`);
      zeroInvariantVerses++;
      resolvedWords += tokens.words.length - unknownWords.size;
      // Outcome signs are read here only as external evidence, after deriving
      // the reading. Their corpus-specific semantics are not assumed.
      for (const choice of qalunAnaReading(reading, QALUN).anaReadings ?? []) {
        const letter = tokens.words[choice.origin.word]!.letters[choice.origin.letter]!;
        const key = `${choice.selected}:maddah=${letter.hints.includes(0x0653)}:zero=${letter.hints.includes(0x06df)}`;
        anaEvidence.set(key, (anaEvidence.get(key) ?? 0) + 1);
      }
    }
    for (const [word, reason] of unknownWords) {
      const key = ref + ":" + word + ":" + reason;
      if (missing.has(key)) continue;
      missing.add(key);
      reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
      if (listUnresolved) {
        const sourceWord = tokens.words[word]!;
        unresolved.push({ ref, mode, ...boundaries, word, reason, range: [sourceWord.start, sourceWord.end] });
      }
      const refs = examples.get(reason) ?? [];
      if (refs.length < 3) refs.push(`${ref}:${word}`);
      examples.set(reason, refs);
    }
    readings++;
  }
}
console.log(JSON.stringify({ verses: corpus.size, words, resolvedWords, readings, zeroInvariantVerses, elapsedMs: Date.now() - started,
  unresolvedWords: Object.fromEntries(reasons), examples: Object.fromEntries(examples),
  ...(listUnresolved ? { unresolved } : {}), anaPrintedEvidence: Object.fromEntries(anaEvidence) }, null, 2));
if (missing.size) process.exitCode = 1;
