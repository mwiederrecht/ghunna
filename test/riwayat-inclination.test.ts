import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { inclinationRules, withInclinations, type InclinationPolicy } from "../src/riwayat/common/inclination.js";

const policy: InclinationPolicy = (vowel) => vowel.origin.letter === 1 && vowel.vowel === "fatha" && vowel.length === "long" ? {
  rule: "dhawat-al-ya", selected: "taqlil", options: ["fath", "taqlil"], poemLines: [292],
} : undefined;
function read(text: string, mode: "continue" | "stop" = "continue") {
  const tokens = tokenize(text), boundaries = boundariesFor(tokens, { startFresh: true }, mode);
  return withInclinations(resolveReading(text, readingInput(tokens, boundaries)), policy);
}

describe("table-selected inclination", () => {
  it("changes the named vowel and preserves both options at continuation and stop", () => {
    for (const text of ["بَابٌ", "قَالَ", "نَارٌ"]) for (const mode of ["continue", "stop"] as const) {
      const reading = read(text, mode);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", quality: "taqlil" }));
      expect(inclinationRules(reading)).toContainEqual(expect.objectContaining({ rule: "dhawat-al-ya", wajh: { selected: "taqlil", options: ["fath", "taqlil"] } }));
    }
  });
  it("does not incline an unlisted vowel", () => {
    expect(inclinationRules(read("فِيهِ"))).toEqual([]);
  });
});
