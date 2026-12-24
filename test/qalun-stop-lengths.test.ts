import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { linRules } from "../src/riwayat/common/lin.js";

function reading(text: string, mode: "continue" | "stop") {
  const verse = tokenize(text);
  return resolveReading(text, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)));
}

describe("Qālūn's stopped lengths", () => {
  it("offers four and six for a stopped final hamzah after a long vowel", () => {
    for (const text of ["ٱلسَّمَاءُ", "جَاءَ", "سُوءٍ"]) {
      expect(maddRules(reading(text, "continue"), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
      for (const length of [4, 6] as const) {
        const params = { ...QALUN, maddMuttasilStop: length };
        expect(maddRules(reading(text, "stop"), params), text).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: length,
          wajh: { selected: String(length), options: ["6", "4"] } }));
      }
    }
  });
  it("names six and four first for stopped līn, then two (180–181)", () => {
    for (const text of ["خَوْفٌ", "ٱلْبَيْتِ", "قُرَيْشٍ"]) {
      expect(linRules(reading(text, "stop"), QALUN), text).toContainEqual(expect.objectContaining({ rule: "madd-lin", counts: 6,
        wajh: { selected: "6", options: ["6", "4", "2"] } }));
      expect(linRules(reading(text, "continue"), QALUN), text).toEqual([]);
    }
    expect(linRules(reading("مِنْ", "stop"), QALUN)).toEqual([]);
  });
});
