import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's ordinary al-āna", () => {
  it("reads the lām before the hamzah even where their written positions are reversed", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, offset] of [[2, 70, 17, 0], [2, 186, 23, 1], [4, 18, 13, 0], [8, 67, 0, 0], [12, 51, 19, 0]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, word ? { stopAt: word - 1 } : { startFresh: true }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        const items = read.items.filter((item) => "origin" in item && item.origin.word === word);
        expect(items.some((item) => item.kind === "unresolved")).toBe(false);
        const lam = items.findIndex((item) => item.kind === "consonant" && item.base === 0x0644 && item.article);
        const hamza = items.findIndex((item) => item.kind === "hamzah" && item.state === "realized");
        expect(lam).toBeGreaterThanOrEqual(0);
        expect(hamza).toBeGreaterThan(lam);
        expect(items[lam]).toEqual(expect.objectContaining({ origin: expect.objectContaining({ letter: offset + 2 }) }));
        expect(items[hamza]).toEqual(expect.objectContaining({ origin: expect.objectContaining({ letter: offset + 1 }) }));
      }
    }
  });
});
