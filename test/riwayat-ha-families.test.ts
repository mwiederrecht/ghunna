import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("additional possessed stems", () => {
  it("links the pronoun between moving sounds and drops its link at a stop", () => {
    for (const stem of ["دِينُهُ", "قَبْلَهُ", "كِتَابُهُ", "وَعْدَهُ", "عِلْمُهُ", "بِإِذْنِهِ"]) {
      const verse = tokenize(`${stem} كِتَابٌ`);
      for (const stop of [false, true]) {
        const input = readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue"));
        const reading = withHaKinayah(resolveReading(verse.text, input), qalunHaPolicy(QALUN));
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha"), stem).toBe(!stop);
      }
    }
    const verse = tokenize("كِتَابٌ كَرِيمٌ");
    const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
  });
});
