import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { HEH, TEH_MARBUTA } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("unaligned kalimatu", () => {
  it("sounds tāʾ in connection and hāʾ at a stop on the Qālūn spelling", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const surah = 7, ayah = 136, word = 12, text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
    const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
    for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      const stop = "stopAt" in boundary && boundary.stopAt === word;
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: stop ? HEH : TEH_MARBUTA, origin: expect.objectContaining({ word }) }));
    }
  });
});
