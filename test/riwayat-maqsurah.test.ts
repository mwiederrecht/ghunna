import { describe, expect, it } from "vitest";
import { YEH } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { jalalahRules } from "../src/riwayat/common/jalalah.js";

describe("alif maqṣūrah after fatḥah", () => {
  it("sounds long ā when no separate superscript alif is written", () => {
    for (const word of ["إِلَى", "عَلَى", "بَلَى"]) {
      const text = `${word} كِتَابٌ`, verse = tokenize(text);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(reading.items, word).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "long", carrier: "alif", origin: expect.objectContaining({ word: 0 }) }));
        expect(reading.items.some((item) => item.kind === "consonant" && item.base === YEH && item.origin.word === 0), word).toBe(false);
      }
    }
    const text = "إِلَى ٱللَّهِ", verse = tokenize(text);
    const reading = resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "madd-before-wasl" }));
    expect(jalalahRules(reading)).toContainEqual(expect.objectContaining({ rule: "lam-jalalah-tafkhim" }));
    const near = tokenize("بَيْنَ"), nearReading = resolveReading(near.text, readingInput(near, boundariesFor(near, {}, "continue")));
    expect(nearReading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: YEH, lin: true }));
  });
});
