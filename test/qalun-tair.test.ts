import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("Qālūn's ṭāʾiran", () => {
  it("recovers the lexical hamzah and tanwīn in both sites", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const [surah, ayah, word] of [[3, 48, 25], [5, 112, 36]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah, ayah } });
        const sounds = reading.items.filter((item) => "origin" in item && item.origin.word === word);
        expect(sounds.some((item) => item.kind === "unresolved")).toBe(false);
        expect(sounds.some((item) => item.kind === "hamzah" && item.state === "realized")).toBe(true);
        expect(sounds.some((item) => item.kind === "tanwin")).toBe(boundary.stopAt !== word);
        expect(sounds.some((item) => item.kind === "vowel" && item.cause === "iwad")).toBe(boundary.stopAt === word);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [558] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: surah + 1, ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(558)) ?? false).toBe(false);
    }
  });
});
