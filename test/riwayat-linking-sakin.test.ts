import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { HAFS_SHATIBIYYAH, QALUN } from "../src/riwayah.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("a particle's temporary vowel before hamzat al-waṣl", () => {
  it("uses the recitation's linking vowel and restores intrinsic sukūn at a stop", () => {
    for (const text of ["فَمَنِ ٱضْطُرَّ", "قُلِ ٱدْعُوا۟", "أَوِ ٱنقُصْ"]) {
      const verse = tokenize(text);
      const read = (stop: boolean, followStart: boolean) => resolveReading(text,
        readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue")), undefined,
        followStart ? QALUN : HAFS_SHATIBIYYAH);
      const last = verse.words[0]!.letters.length - 1;
      for (const followStart of [false, true]) {
        const stopped = read(true, followStart);
        expect(stopped.items).toContainEqual(expect.objectContaining({ kind: "consonant", sakin: true, originalSakin: true,
          sourceVowel: null, origin: expect.objectContaining({ word: 0, letter: last }) }));
        expect(stopped.items.some((item) => item.kind === "vowel" && item.origin.word === 0 && item.origin.letter === last)).toBe(false);
        const connected = read(false, followStart);
        expect(connected.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: followStart ? "damma" : "kasra",
          origin: expect.objectContaining({ word: 0, letter: last }) }));
      }
      expect(annotateShared(verse, { stopAt: 0 }).some((item) => item.rule === "rawm" && item.range[0] === verse.words[0]!.letters.at(-1)!.start)).toBe(false);
    }
  });
  it("gives min before an article fatḥ and keeps a lexical vowel outside these particles", () => {
    const text = "مِنَ ٱلْقَوْمِ", verse = tokenize(text);
    const read = resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    expect(read.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", origin: expect.objectContaining({ word: 0, letter: 1 }) }));
    expect(annotateShared(tokenize("بَشَرِ ٱلْقَوْمِ"), { stopAt: 0 }).some((item) => item.rule === "rawm")).toBe(true);
  });
});
