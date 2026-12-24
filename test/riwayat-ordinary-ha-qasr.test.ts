import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("ordinary hāʾ without ṣilah", () => {
  it("retains qaṣr as a sound state without a redundant general label", () => {
    for (const text of ["فِيهِ كِتَابٌ", "عَلَيْهِ رَحْمَةٌ", "مِنْهُ كِتَابٌ"]) {
      const verse = tokenize(text);
      const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
      expect(reading.items.some((item) => item.kind === "consonant" && item.haKinayah === "qasr"), text).toBe(true);
      expect(haKinayahRules(reading).some((a) => a.rule === "qasr-ha-kinayah"), text).toBe(false);
    }
    const text = "بِهِ كِتَابٌ", verse = tokenize(text);
    const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), qalunHaPolicy(QALUN));
    expect(haKinayahRules(reading)).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
  });
});
