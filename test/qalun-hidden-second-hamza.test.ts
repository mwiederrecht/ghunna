import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withInWordHamzas } from "../src/riwayat/common/inword-hamza.js";
import { qalunInWordHamzaPolicy } from "../src/riwayat/qalun/inword-hamza.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's independently aligned second hamzah", () => {
  it("recovers the softened kasrah hamzah and separator in three interrogatives", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word] of [[12, 90, 1], [13, 5, 4], [17, 49, 1]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" }), aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
        expect(raw.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        const reading = withInWordHamzas({ ...raw, verseRef: { surah, ayah } }, QALUN, qalunInWordHamzaPolicy);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", sourceVowel: "kasra", origin: expect.objectContaining({ word }) }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", cause: "hamza-fasl", origin: expect.objectContaining({ word }) }));
      }
    }
    const text = "أَمَرَ", verse = tokenize(text, { profile: "kfgqpc" });
    const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")),
      { alignedSourceWords: tokenize(text).words, verseRef: { surah: 2, ayah: 1 } });
    expect(withInWordHamzas(raw, QALUN, qalunInWordHamzaPolicy).inWordHamzas ?? []).toEqual([]);
  });
});
