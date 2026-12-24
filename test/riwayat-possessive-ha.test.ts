import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("further possessed stems", () => {
  it("identifies the suffixed hāʾ in connection and drops its link at a stop", () => {
    for (const text of ["وَجْهَهُ كِتَابٌ", "أَجْرُهُ كِتَابٌ", "ٱسْمُهُ كِتَابٌ", "سُبْحَانَهُ كِتَابٌ",
      "أَهْلَهُ كِتَابٌ", "نَفْسَهُ كِتَابٌ", "شَطْرَهُ كِتَابٌ", "يَتْلُونَهُ كِتَابٌ"]) {
      const verse = tokenize(text);
      for (const stop of [false, true]) {
        const raw = resolveReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue")));
        const reading = withHaKinayah(raw, qalunHaPolicy(QALUN));
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha"), text).toBe(!stop);
      }
    }
    const verse = tokenize("وَجْهُ كَرِيمٍ");
    const raw = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    expect(withHaKinayah(raw, qalunHaPolicy(QALUN)).items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
  });
});
