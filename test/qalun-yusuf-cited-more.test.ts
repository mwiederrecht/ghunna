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

describe("further cited Nāfiʿ forms in Hūd and Yūsuf", () => {
  it("resolves the cited sounds in connection, at a stop and from a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[11, 46, 11, 760], [12, 12, 3, 775], [12, 13, 2, 393], [12, 19, 7, 775],
      [12, 36, 7, 390], [12, 36, 13, 390], [12, 38, 2, 400], [12, 47, 4, 779], [12, 64, 13, 780]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 12 && ayah === 12) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.origin.letter === 3 && item.vowel === "kasra")).toBe(!stopped);
        }
        if (surah === 12 && ayah === 19) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "consonant" && item.origin.word === word && item.origin.letter === 6)).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.origin.letter === 6 && item.vowel === "fatha")).toBe(!stopped);
        }
        if (ayah === 13 || ayah === 36 || ayah === 38) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.lexicalChoices?.some((choice) => choice.origin.word === word && choice.rule === "ya-idafah") ?? false).toBe(!stopped);
        }
        if (ayah === 47 || ayah === 64) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "tanwin" && item.origin.word === word)).toBe(!stopped);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.cause === "iwad")).toBe(stopped);
        }
      }
    }
  });
});
