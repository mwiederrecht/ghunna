import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHadihiSila } from "../src/riwayat/common/demonstrative-ha.js";
import { maddRules } from "../src/riwayat/common/madd.js";

function read(text: string, stop = false, sakt = false) {
  const verse = tokenize(text), input = readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : { startFresh: true }, "continue"));
  return withHadihiSila({ ...resolveReading(text, input), ...(sakt ? { saktAfterWord: new Set([0]) } : {}) });
}

describe("the demonstrative hāʾ of hādhihi", () => {
  it("derives the link before moving sounds without a printed small yāʾ", () => {
    for (const text of ["هَٰذِهِ أُمَّةٌ", "هَٰذِهِ جَنَّةٌ", "وَهَٰذِهِ أَرْضٌ"]) {
      const reading = read(text);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", cause: "sila-ha" }));
      expect(read(text, true).items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
    }
    expect(maddRules(read("هَٰذِهِ أُمَّةٌ"), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
  });
  it("does not link before a sākin, across sakt, or on another hāʾ", () => {
    for (const reading of [read("هَٰذِهِ ٱلْقَرْيَةَ"), read("هَٰذِهِ أُمَّةٌ", false, true), read("نَفْقَهُ أَمْرًا")])
      expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
  });
});
