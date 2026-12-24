import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("further possessed noun families", () => {
  it("derives ṣilah without an outcome mark and removes it at a stop", () => {
    for (const stem of ["حُبِّهِ", "إِثْمُهُ", "مَحِلَّهُ", "رَأْسِهِ", "قَوْلُهُ", "فَحَسْبُهُ"]) {
      const verse = tokenize(`${stem} كِتَابٌ`);
      for (const stop of [false, true]) {
        const input = readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue"));
        const reading = withHaKinayah(resolveReading(verse.text, input), qalunHaPolicy(QALUN));
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha"), stem).toBe(!stop);
      }
    }
    const verse = tokenize("حُسْنٌ كَرِيمٌ");
    const reading = withHaKinayah(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
  });
});
