import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("hāʾ suffixes on common verbs and nouns", () => {
  it("links the object between moving sounds and drops the link at a stop", () => {
    for (const stem of ["جَاءَهُ", "خَلَقَهُ", "قَلْبَهُ", "كَذَّبَهُ", "يَعِدُهُ"]) {
      const verse = tokenize(`${stem} كِتَابٌ`);
      for (const stop of [false, true]) {
        const input = readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue"));
        const reading = withHaKinayah(resolveReading(verse.text, input), qalunHaPolicy(QALUN));
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha"), stem).toBe(!stop);
      }
    }
    const longBefore = tokenize("تَرَاهُ كِتَابٌ");
    const unlinked = withHaKinayah(resolveReading(longBefore.text, readingInput(longBefore, boundariesFor(longBefore, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(unlinked.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
    const verse = tokenize("قَلْبٌ كَرِيمٌ");
    const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
  });
});
