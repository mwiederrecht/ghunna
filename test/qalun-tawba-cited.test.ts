import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("cited Nāfiʿ readings in al-Tawbah", () => {
  it("resolves the omitted conjunction, the passive verbs and hār", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [ayah, word, line] of [[108, 0, 735], [110, 1, 735], [110, 2, 735], [110, 11, 735], [110, 12, 735], [110, 16, 323]] as const) {
      const text = corpus.get(9, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 9, ayah)!, verseRef: { surah: 9, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `9:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((item) => item.origin.word === word && item.poemLines.includes(line)), `9:${ayah}:${word}`).toBe(true);
        if (word === 16) {
          const result = annotateVerse(9, ayah, { corpus, riwayah: QALUN, ...boundary });
          expect(result.annotations.some((item) => item.rule === "imala-kubra" && item.range[0] >= verse.words[word]!.start && item.range[0] < verse.words[word]!.end)).toBe(true);
        }
      }
    }
  });
});
