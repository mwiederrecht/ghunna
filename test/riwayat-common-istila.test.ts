import { describe, expect, it } from "vitest";
import { DAD, DAL, QAF, SAD } from "../src/chars.js";
import { annotate } from "../src/engine.js";
import { istilaa } from "../src/riwayat/common/istila.js";
import type { Reading, ReadingItem } from "../src/riwayat/common/phonology.js";

function reading(text: string, base: number, boundary: ReadingItem): Reading {
  return { text, items: [{ kind: "verse-boundary", edge: "start" },
    { kind: "consonant", origin: { word: 0, letter: 0, range: [0, [...text].length] },
      base, geminated: false, article: false }, boundary, { kind: "verse-boundary", edge: "end" }] };
}

describe("istiʿlāʾ from a resolved reading", () => {
  const stop = { kind: "word-boundary", afterWord: 0, stop: true } as const;
  const join = { kind: "word-boundary", afterWord: 0, stop: false } as const;
  it("annotates three elevated consonants in continuation and at a stop", () => {
    for (const [text, base] of [["صَ", SAD], ["ضُ", DAD], ["قِ", QAF]] as const) {
      const continuation = istilaa(reading(text, base, join));
      expect(continuation).toHaveLength(1);
      expect(continuation[0]).toMatchObject({ rule: "tafkhim-istila", range: [0, 2], trigger: { letters: text } });
      expect(istilaa(reading(text, base, stop))).toEqual(continuation);
      expect(continuation).toEqual(annotate(text).filter((a) => a.rule === "tafkhim-istila"));
    }
  });
  it("does not classify a neighboring non-elevated consonant", () => {
    expect(istilaa(reading("دَ", DAL, join))).toEqual([]);
  });
  it("does not classify an unresolved written letter at a fresh start", () => {
    const unresolved: Reading = { text: "قَ", items: [{ kind: "verse-boundary", edge: "start" },
      { kind: "unresolved", origin: { word: 0, letter: 0, range: [0, 2] }, reason: "unresolved" }] };
    expect(istilaa(unresolved)).toEqual([]);
  });
});
