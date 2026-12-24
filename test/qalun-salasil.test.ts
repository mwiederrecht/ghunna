import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's salāsilan and qawārīran", () => {
  it("reads tanwīn in connection and ʿiwaḍ at a stop at each of the three sites", () => {
    for (const [ayah, word] of [[4, 3], [15, 7], [16, 0]] as const) {
      const text = corpus.get(76, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const stop of [false, true]) {
        const options = stop ? { stopAt: word } : { startFresh: true };
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, options, "continue")), { verseRef: { surah: 76, ayah } });
        const sounds = reading.items.filter((item) => "origin" in item && item.origin.word === word);
        expect(sounds.some((item) => item.kind === "unresolved")).toBe(false);
        expect(sounds.some((item) => item.kind === "tanwin")).toBe(!stop);
        expect(sounds.some((item) => item.kind === "vowel" && item.cause === "iwad")).toBe(stop);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word)).toBe(true);
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 75, ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === word) ?? false).toBe(false);
    }
  });
});
