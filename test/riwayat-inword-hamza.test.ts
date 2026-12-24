import { describe, expect, it } from "vitest";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { inWordHamzaRules, withInWordHamzas, type InWordHamzaPolicy } from "../src/riwayat/common/inword-hamza.js";

const policy: InWordHamzaPolicy = () => ({ action: "soften-alif", insertAlif: true, selected: "soften-with-alif", options: ["soften-with-alif"], poemLines: [183, 196] });
function read(text: string, mode: "continue" | "stop" = "continue") {
  const tokens = tokenize(text), boundaries = boundariesFor(tokens, { startFresh: true }, mode);
  return withInWordHamzas(resolveReading(text, readingInput(tokens, boundaries)), HAFS_SHATIBIYYAH, policy);
}

describe("table-driven hamzahs in one word", () => {
  it("inserts a separating alif and softens the second hamzah", () => {
    for (const text of ["أَأَنذَرْتَ", "أَإِنَّ", "أَأُنْزِلَ"]) {
      const reading = read(text);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened" }));
      expect(inWordHamzaRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", counts: 2 }));
      expect(inWordHamzaRules(read(text, "stop"))).toHaveLength(1);
    }
  });
  it("does not change a word with only one hamzah", () => {
    expect(inWordHamzaRules(read("أَمَرَ"))).toEqual([]);
  });
  it("can replace an originally sākin second hamzah with a long alif", () => {
    const tokens = tokenize("أَأْتَى"), boundaries = boundariesFor(tokens, { startFresh: true }, "continue");
    const reading = withInWordHamzas(resolveReading(tokens.text, readingInput(tokens, boundaries)), HAFS_SHATIBIYYAH,
      () => ({ action: "replace-alif", insertAlif: false, selected: "ibdal", options: ["ibdal"], poemLines: [225] }));
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "long", cause: "hamza-replacement" }));
  });
});
