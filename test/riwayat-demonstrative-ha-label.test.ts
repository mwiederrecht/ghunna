import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHadihiSila } from "../src/riwayat/common/demonstrative-ha.js";
import { haKinayahRules } from "../src/riwayat/common/ha-kinayah.js";

describe("the hāʾ of hādhihi", () => {
  it("names its sourced link before a moving sound, including without the printed yāʾ", () => {
    for (const text of ["هَٰذِهِ كِتَابٌ", "هَٰذِهِ رَحْمَةٌ", "هَٰذِهِ جَنَّةٌ"]) {
      const verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }]) {
        const reading = withHadihiSila(resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue"))));
        expect(haKinayahRules(reading), text).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
      }
      const stopped = withHadihiSila(resolveReading(text, readingInput(verse, boundariesFor(verse, { stopAt: 0 }, "continue"))));
      expect(haKinayahRules(stopped), text).not.toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
    }
    const text = "هَٰذِهِ ٱلْقَرْيَةُ", verse = tokenize(text);
    const reading = withHadihiSila(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))));
    expect(haKinayahRules(reading)).not.toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
  });
});
