import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("combined qaṭʿ hamzah and long alif in named lexical families", () => {
  it("reconstructs both sounds from the independent source in connection, stop and start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of [{ surah: 5, ayah: 108, word: 50 }, { surah: 6, ayah: 77, word: 14 }, { surah: 7, ayah: 16, word: 1 }]) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.items.some((item) => item.kind === "hamzah" && item.state === "realized" && item.origin.word === site.word)).toBe(true);
        expect(reading.items.some((item) => item.kind === "vowel" && item.vowel === "fatha" && item.length === "long" && item.origin.word === site.word)).toBe(true);
      }
    }
  });
});
