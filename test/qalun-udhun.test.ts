import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { THAL } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_VOWEL_FAMILIES } from "../src/riwayat/qalun/word-families.js";

describe("Nāfiʿ's udhun family", () => {
  it("sounds the dhāl sākin in definite, indefinite, possessive and dual forms", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of [{ surah: 5, ayah: 47, word: 10 }, { surah: 5, ayah: 47, word: 11 }, { surah: 9, ayah: 61, word: 6 }, { surah: 31, ayah: 6, word: 11 }]) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: THAL, sakin: true, origin: expect.objectContaining({ word: site.word }) }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word: site.word }), poemLines: [616, 617] }));
      }
    }
    const text = "أَذِنَ", verse = tokenize(text), input = readingInput(verse, boundariesFor(verse, {}, "continue"));
    const positions = input.flatMap((item) => item.kind === "position" ? [item.position] : []);
    expect(QALUN_VOWEL_FAMILIES.flatMap((family) => family.edits(positions, verse.words[0]!, { start: false }) ?? [])).toEqual([]);
  });
});
