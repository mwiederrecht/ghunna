import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { HAFS_MERGER_PAIRS, mergerRules } from "../src/riwayat/common/mergers.js";

describe("final līn wāw before another wāw", () => {
  it("merges a consonantal wāw but keeps a long-vowel wāw distinct", () => {
    for (const text of ["عَصَوْا وَكَانُوا", "ٱهْتَدَوْا وَقَالُوا", "ٱتَّقَوْا وَءَامَنُوا"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(mergerRules(reading, HAFS_MERGER_PAIRS).annotations, text).toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn" }));
      }
      const stopped = resolveReading(text, readingInput(verse, boundariesFor(verse, { stopAt: 0 }, "continue")));
      expect(mergerRules(stopped, HAFS_MERGER_PAIRS).annotations, text).not.toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn" }));
    }
    for (const text of ["قَالُوا وَأَقْبَلُوا", "فِي يَتَامَى"]) {
      const verse = tokenize(text), reading = resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")));
      expect(mergerRules(reading, HAFS_MERGER_PAIRS).annotations, text).not.toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn" }));
    }
  });
});
