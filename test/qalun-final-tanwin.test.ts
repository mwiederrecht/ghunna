import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("lexical final tanwīn across a verse boundary", () => {
  it("restores the independently aligned tanwīn without using the printed iqlāb sign", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const surah = 4, ayah = 136, word = 19, original = corpus.get(surah, ayah)!;
    const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
    for (const text of [original, original.replaceAll("ۢ", "")]) {
      const verse = tokenize(text, { profile: "kfgqpc" });
      for (const stop of [false, true]) {
        const input = readingInput(verse, boundariesFor(verse, stop ? { stopAt: word } : {}, "continue"));
        const reading = qalunReading(text, input, { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(reading.items.some((item) => item.kind === (stop ? "vowel" : "tanwin") && item.origin.word === word &&
          (item.kind === "tanwin" ? item.vowel === "fath" : item.kind === "vowel" && item.cause === "iwad"))).toBe(true);
      }
    }
  });
});
