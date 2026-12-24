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

describe("cited Nāfiʿ readings in Yūnus and Hūd", () => {
  it("resolves the cited forms at the join, stop and fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[10, 23, 15, 746], [10, 88, 13, 662], [11, 65, 12, 761], [11, 70, 8, 762], [11, 108, 2, 766],
      [11, 111, 0, 766], [11, 111, 2, 767], [11, 80, 8, 765], [15, 65, 0, 765], [44, 22, 0, 765],
      [20, 76, 4, 765], [20, 76, 5, 765], [26, 52, 3, 765], [26, 52, 4, 765]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if ((surah === 20 && word === 5) || (surah === 26 && word === 4)) {
          const fresh = "stopAt" in boundary && boundary.stopAt === word - 1;
          expect(reading.items.some((item) => item.kind === "wasl" && item.origin.word === word && item.state === (fresh ? "realized" : "omitted"))).toBe(true);
        }
        if ((surah === 20 && word === 4) || (surah === 26 && word === 3)) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.vowel === "kasra" && item.origin.letter === 1)).toBe(!stopped);
        }
      }
    }
  });
});
