import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";

describe("ṭāʾ before tāʾ", () => {
  it("retains the ṭāʾ's iṭbāq through the merger, including at a stop and a fresh start", () => {
    for (const text of ["بَسَطْتَ", "فَرَّطْتُمْ", "أَحَطْتُ"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { stopAt: 0 }, { startFresh: true }]) {
        const reading = withMergerPartners(resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), HAFS_MERGER_PAIRS);
        expect(reading.mergers).toContainEqual(expect.objectContaining({ retainedQuality: "itbaq" }));
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x062a, retainedQualities: ["itbaq"] }));
      }
    }
    const verse = tokenize("رَفَعْتَ");
    const reading = withMergerPartners(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), HAFS_MERGER_PAIRS);
    expect(reading.mergers?.some((item) => item.retainedQuality === "itbaq") ?? false).toBe(false);
  });
});
