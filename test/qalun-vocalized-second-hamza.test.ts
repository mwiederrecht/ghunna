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

describe("Qālūn's written, vowelled second hamzah", () => {
  it("keeps the separating alif and softens the independently aligned hamzah", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const surah = 6, ayah = 20, word = 18, text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
    const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
    for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
      const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah, ayah } });
      expect(raw.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
      const reading = withInWordHamzas({ ...raw, verseRef: { surah, ayah } }, QALUN, qalunInWordHamzaPolicy);
      const sounds = reading.items.filter((item) => "origin" in item && item.origin.word === word);
      expect(sounds).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", sourceVowel: "kasra", origin: expect.objectContaining({ word }) }));
      expect(sounds).toContainEqual(expect.objectContaining({ kind: "vowel", cause: "hamza-fasl", origin: expect.objectContaining({ word }) }));
    }
  });
});
