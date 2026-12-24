import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("cited word readings", () => {
  it("resolves the Qālūn reading with its source in connection, at a stop and at a start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, line] of [[6, 142, 24, 675], [7, 164, 14, 702], [6, 163, 1, 679],
      [18, 89, 7, 851], [28, 32, 13, 947], [16, 12, 6, 687], [7, 141, 8, 694], [7, 186, 6, 708], [6, 24, 2, 632], [74, 5, 0, 1090]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((item) => item.origin.word === word && item.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
      }
    }
  });
});
