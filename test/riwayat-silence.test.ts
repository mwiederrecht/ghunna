import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";

describe("shared silent positions", () => {
  it("annotates explicit silence and the silent wāw seat", () => {
    for (const text of ["قَالُوا۟", "أَنَا۠", "ٱلصَّلَوٰةَ"])
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "silent")).toBe(true);
    expect(annotateShared(tokenize("قَالَ")).some((a) => a.rule === "silent")).toBe(false);
  });
  it("restores anā's final alif at a stop", () => {
    const result = annotateShared(tokenize("أَنَا۠"), { mode: "stop" });
    expect(result.some((a) => a.rule === "silent")).toBe(false);
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-tabii", counts: 2 }));
  });
  it("derives common written carriers without consulting their printed zero", () => {
    for (const text of ["كَفَرُوا۟", "يَرَوْا۟", "أُو۟لَٰٓئِكَ", "أُو۟لِى", "مِا۟ئَةٍ", "وَمَلَإِي۟هِۦ", "أَنَا۠"]) {
      for (const mode of ["continue", "stop"] as const) {
        const sounds = (source: string) => {
          const verse = tokenize(source), reading = resolveReading(source, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)));
          return reading.items.map((item) => "origin" in item ? { ...item, origin: { word: item.origin.word, letter: item.origin.letter },
            ...(item.kind === "vowel" && item.governingOrigin ? { governingOrigin: { word: item.governingOrigin.word, letter: item.governingOrigin.letter } } : {}) } : item);
        };
        expect(sounds(text)).toEqual(sounds(text.replace(/[۟۠]/gu, "")));
      }
    }
    expect(annotateShared(tokenize("هَوَا")).some((a) => a.rule === "silent")).toBe(false);
  });
});
