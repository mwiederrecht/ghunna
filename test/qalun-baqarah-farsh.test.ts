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
      [80, 6, 463, "khaṭīʾātuhu", "fatha"], [84, 48, 462, "yaʿmalūn", "fatha"], [97, 7, 473, "wa-mīkāʾila", "fatha"],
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
          expect(reading.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }), poemLines: [word === 1 ? 498 : 499] }));
          if (word === lakinWord) expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0646,
            geminated: false, origin: expect.objectContaining({ word }), ...(boundary.stopAt === word ? { sakin: true } : {}) }));
        }
      }
    }
  });
  it("resolves the three-word fidyatu phrase and al-salmi", () => {
    for (const [ayah, word, name, lines] of [[183, 16, "fidyatu", [500, 501]], [183, 17, "ṭaʿāmi", [500, 501]],
      [183, 18, "masākīna", [500, 501]], [206, 5, "al-salmi", [506]]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }),
          selected: { name, option: "fixed" }, poemLines: [...lines] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 3, ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === word) ?? false).toBe(false);
    }
  });
  it("resolves wa-awṣā, yaqūlu and both qadruhu words", () => {
    for (const [ayah, word, name, lines] of [[131, 0, "wa-awṣā", [485, 486]], [139, 1, "yaqūlūna", [487]], [212, 17, "yaqūlu", [506]],
      [234, 16, "qadruhu", [513]], [234, 19, "qadruhu", [513]], [238, 5, "waṣiyyatun", [514, 515]],
      [243, 7, "fa-yuḍāʿifuhu", [516, 517]], [244, 23, "ʿasītum", [516, 517]], [258, 52, "nunshiruhā", [522]]] as const) {
      const text = corpus.get(2, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, word ? { stopAt: word - 1 } : { startFresh: true }]) {
        const read = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { verseRef: { surah: 2, ayah } });
        expect(read.items.some((item) => item.kind === "unresolved" && item.origin.word === word)).toBe(false);
        expect(read.farshReadings).toContainEqual(expect.objectContaining({ origin: expect.objectContaining({ word }),
          selected: { name, option: "fixed" }, poemLines: [...lines] }));
      }
      const near = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: { surah: 3, ayah } });
      expect(near.farshReadings?.some((entry) => entry.origin.word === word) ?? false).toBe(false);
    }
  });
});
