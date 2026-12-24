/** Compare independently derived hāʾ states after removing every final
 * printed hāʾ link sign in a verse. Source coordinates are word/letter
 * indices because removing a sign shifts subsequent codepoint ranges. */
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { HEH, SMALL_WAW, SMALL_YEH } from "../../src/chars.js";
import { QALUN } from "../../src/riwayah.js";
import { tokenize } from "../../src/tokenizer.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { withHaKinayah } from "../../src/riwayat/common/ha-kinayah.js";
import { withHadihiSila } from "../../src/riwayat/common/demonstrative-ha.js";
import type { Reading } from "../../src/riwayat/common/phonology.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../../src/riwayat/qalun/reading.js";
import { qalunHaPolicy } from "../../src/riwayat/qalun/ha-kinayah.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows), source = new Map<string, string>();
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const b = line.indexOf("|", line.indexOf("|") + 1);
  source.set(line.slice(0, b), line.slice(b + 1));
}
const started = Date.now(), failures: string[] = [];
let verses = 0, links = 0;
for (const { sura_no: surah, aya_no: ayah } of rows) {
  const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
  const sites = verse.words.flatMap((word) => {
    const last = word.letters.at(-1), heh = word.letters.at(-2);
    return last && heh?.base === HEH && [SMALL_WAW, SMALL_YEH].includes(last.base) ? [{ word: word.index, letter: word.letters.length - 2, start: last.start, end: last.end }] : [];
  });
  if (!sites.length) continue;
  const remove = new Set(sites.flatMap((site) => Array.from({ length: site.end - site.start }, (_, i) => site.start + i)));
  const altered = [...text].filter((_, index) => !remove.has(index)).join("");
  const aligned = alignedTanzilWords(corpus, source, surah, ayah), policy = qalunHaPolicy(QALUN);
  const read = (value: string) => {
    const tokens = tokenize(value, { profile: "kfgqpc" });
    const reading = qalunReading(value, readingInput(tokens, boundariesFor(tokens, {}, "continue")),
      { riwayah: QALUN, verseRef: { surah, ayah }, ...(aligned ? { alignedSourceWords: aligned } : {}) });
    return withHadihiSila(withHaKinayah(reading, policy));
  };
  const original = read(text), without = read(altered);
  const state = (reading: Reading, word: number, letter: number) => {
    const h = reading.items.find((item) => item.kind === "consonant" && item.origin.word === word && item.origin.letter === letter && item.base === HEH);
    const unresolved = reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word);
    const linked = reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.cause === "sila-ha" &&
      (item.origin.letter === letter || item.origin.letter === letter + 1));
    return { h: h?.kind === "consonant" ? h.haKinayah ?? null : null, unresolved, linked };
  };
  for (const site of sites) {
    const before = state(original, site.word, site.letter), after = state(without, site.word, site.letter);
    if (JSON.stringify(before) !== JSON.stringify(after) && failures.length < 50)
      failures.push(`${surah}:${ayah}:${site.word}:${site.letter} ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
    links++;
  }
  verses++;
}
console.log(JSON.stringify({ verses, links, failures, elapsedMs: Date.now() - started }, null, 2));
if (failures.length) process.exitCode = 1;
