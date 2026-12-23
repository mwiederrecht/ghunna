import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's first Baqarah farsh words", () => {
  it("resolves both named readings in connection, at a stop and at a fresh start", () => {
    for (const [ayah, word, line, name, initialVowel] of [[8, 5, 445, "yukhādiʿūn", "damma"], [9, 11, 446, "yukadhdhibūn", "damma"],
      [80, 6, 463, "khaṭīʾātuhu", "fatha"], [97, 7, 473, "wa-mīkāʾila", "fatha"],
      [118, 6, 479, "lā tasʾal", "fatha"], [124, 6, 484, "wa-ttakhadhū", "fatha"]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }),
          selected: { name, option: "fixed" }, poemLines: [line] }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: initialVowel, origin: expect.objectContaining({ word, letter: 0 }) }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 2, ayah: ayah + 100 } });
      expect(near.farshReadings).toBeUndefined();
      expect(near.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(true);
    }
  });
  it("keeps the two birr nominatives and the light nūn of lākin at their own sites", () => {
    for (const [ayah, birrWords, lakinWord] of [[176, [1, 9], 8], [188, [16], 15]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const word of [...birrWords, lakinWord]) {
        for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
          const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah } });
          expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
          expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [498] }));
          if (word === lakinWord) expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0646,
            geminated: false, origin: expect.objectContaining({ word }), ...(boundary.stopAt === word ? { sakin: true } : {}) }));
        }
      }
    }
  });
});
