import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { prepareHaLinks } from "../src/riwayat/common/ha-link-evidence.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("a final root hāʾ", () => {
  it("does not treat the root as an unidentified pronominal suffix", () => {
    for (const word of ["تَنتَهِ", "يَنتَهِ", "نَفْقَهُ", "فَوَاكِهُ"]) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const raw = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        const reading = prepareHaLinks(raw, qalunHaPolicy(QALUN));
        expect(reading.items.some((item) => item.kind === "unresolved" && item.reason === "ha-lexeme"), word).toBe(false);
        expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha"), word).toBe(false);
      }
    }
  });
});
