import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("lexically identified hāʾ links", () => {
  it("derives the same link with and without the printed small wāw", () => {
    for (const stem of ["وَجْهَهُ", "أَجْرُهُ", "رَبَّهُ"]) {
      for (const stop of [false, true]) {
        const outcomes = ["", "ۥ"].map((mark) => {
          const verse = tokenize(`${stem}${mark} كِتَابٌ`);
          const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue")));
          const linked = withHaKinayah(reading, qalunHaPolicy(QALUN));
          return linked.items.filter((item) => item.kind === "vowel" && item.cause === "sila-ha").map((item) => item.kind === "vowel" ? [item.vowel, item.length, item.carrier] : []);
        });
        expect(outcomes[0]).toEqual(outcomes[1]);
        expect(outcomes[0]).toHaveLength(stop ? 0 : 1);
      }
    }
  });
});
