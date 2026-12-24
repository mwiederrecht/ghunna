import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("two written yāʾ positions in ayyām", () => {
  it("uses the independently aligned doubled yāʾ and preserves the final vowel", () => {
    for (const prefix of ["", "بِ", "لِ"]) {
      const text = `${prefix}أَييَّٰمِ`, original = `${prefix}أَيَّىٰمِ`;
      const verse = tokenize(text, { profile: "kfgqpc" }), source = tokenize(original).words;
      for (const mode of ["continue", "stop"] as const) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)), { alignedSourceWords: source });
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items.some((item) => item.kind === "omitted" && item.reason === "silent-always")).toBe(true);
        expect(reading.items.some((item) => item.kind === "consonant" && item.geminated)).toBe(true);
      }
    }
    const text = "أَيَّامِ", verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { alignedSourceWords: tokenize(text).words });
    expect(reading.items.some((item) => item.kind === "omitted" && item.reason === "silent-always")).toBe(false);
  });
});
