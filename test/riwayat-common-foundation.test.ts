import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { mergeReadings, runModes } from "../src/riwayat/common/modes.js";
import { annotateWithProfile } from "../src/riwayat/common/core.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { istilaa } from "../src/riwayat/common/istila.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";

const verse = tokenize("بِسْمِ رَبِّكَ الَّذِي");
const annotation = (range: [number, number], derivation: string): Annotation => ({
  rule: "madd-tabii", range, derivation,
  name: { arabic: "مد", transliteration: "madd", english: "extension" },
  trigger: { letters: "ا", description: "example" },
  citation: { text: "tuhfah", lines: [41] }, waqfDependent: false, confidence: "certain",
});

describe("shared recitation foundations", () => {
  it("marks only requested stops and starts, including the word after a stop", () => {
    const b = boundariesFor(verse, { stopAt: 0, startFresh: true }, "stop");
    expect([0, 1, 2].map((i) => b.isStopAfter(i))).toEqual([true, false, true]);
    expect([0, 1, 2].map((i) => b.isStartAt(i))).toEqual([true, true, false]);
    expect(b.crossesStop(0, 2)).toBe(true);
    expect(b.crossesStop(1, 2)).toBe(false);
    expect(boundariesFor(verse, {}, "continue").isStartAt(0)).toBe(false);
    expect(() => boundariesFor(verse, { stopAt: 3 }, "continue")).toThrow(RangeError);
    expect(() => boundariesFor(verse, { stopAt: -1 }, "stop")).toThrow(RangeError);
  });

  it("preserves codepoint ranges and hides printed hints from reading positions", () => {
    const text = "بَ۪ا رَبِّ";
    const tokens = tokenize(text, { profile: "kfgqpc" });
    const items = readingInput(tokens, boundariesFor(tokens, { stopAt: 0 }, "continue"));
    const positions = items.filter((x) => x.kind === "position");
    expect(positions[0]).toMatchObject({ position: { range: [0, 3], vowel: "fatha" } });
    expect(positions[0]!.position).not.toHaveProperty("hints");
    expect(items).toContainEqual({ kind: "word-start", word: 1, utteranceStart: true });
    expect(items).toContainEqual({ kind: "word-end", word: 0, stop: true });
  });

  it("derives both mode from two concrete runs and keeps changed details", () => {
    const calls: boolean[] = [];
    const output = runModes(verse, { mode: "both", stopAt: 0 }, (b) => {
      calls.push(b.isStopAfter(2));
      expect(b.isStartAt(1)).toBe(true);
      return [annotation([0, 1], b.isStopAfter(2) ? "stop" : "continue")];
    });
    expect(calls).toEqual([false, true]);
    expect(output[0]!.contexts?.wasl.derivation).toBe("continue");
    expect(output[0]!.contexts?.waqf.derivation).toBe("stop");
  });

  it("reserves exact pairs before pairing repeated rule and range values", () => {
    const a = annotation([0, 1], "a"), b = annotation([0, 1], "b"), c = annotation([0, 1], "c");
    const output = mergeReadings([a, b], [b, c]);
    expect(output[0]!.contexts?.waqf.derivation).toBe("c");
    expect(output[1]).toEqual(b);
    expect(mergeReadings([a], [annotation([1, 2], "other")]).map((x) => x.appliesIn)).toEqual(["wasl", "waqf"]);
  });

  it("accepts an explicitly configured recitation without changing the registry", () => {
    const profile = { inputProfile: "tanzil" as const, read: (text: string, input: Parameters<typeof resolveReading>[1]) => resolveReading(text, input), passes: [istilaa] };
    const params = { ...HAFS_SHATIBIYYAH, id: "example" };
    expect(annotateWithProfile(tokenize("صَ"), { riwayah: params, mode: "both" }, profile)).toContainEqual(expect.objectContaining({ rule: "tafkhim-istila" }));
    expect(() => annotateWithProfile(tokenize("صَ"), { riwayah: { ...params, inputProfile: "kfgqpc" } }, profile)).toThrow(RangeError);
  });
});
