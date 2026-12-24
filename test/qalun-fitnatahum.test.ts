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

describe("Nāfiʿ's cited words in al-Anʿām and al-Māʾidah", () => {
  it("resolves each named word in all three boundary settings", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, line] of [[6, 24, 3, 632], [5, 97, 12, 625], [5, 97, 13, 625], [6, 34, 8, 637],
      [6, 120, 21, 663], [6, 123, 2, 550], [49, 12, 23, 550]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 6 && ayah === 24) expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === 3 && item.origin.letter === 3 && item.vowel === "fatha")).toBe(true);
      }
    }
  });
});
