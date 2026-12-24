import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { JEEM } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("cited Nāfiʿ words in Yūnus and al-Tawbah", () => {
  it("resolves the words and their sounded hamzah and vowels at each boundary", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, line] of [[10, 2, 24, 742], [10, 5, 19, 742], [10, 5, 20, 742], [10, 103, 8, 753], [9, 111, 10, 736]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 10 && ayah === 5 && word === 20) {
          expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === word && item.vowel === "fatha")).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.vowel === "fatha" && item.length === "long")).toBe(true);
        }
        if (surah === 10 && ayah === 103 && word === 8 && "stopAt" in boundary && boundary.stopAt === word) {
          expect(reading.items.some((item) => item.kind === "consonant" && item.base === JEEM && item.origin.word === word && item.stopTail)).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.word === word)).toBe(false);
        }
      }
    }
  });
});
