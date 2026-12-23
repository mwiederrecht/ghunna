import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { inWordHamzaRules, withInWordHamzas } from "../src/riwayat/common/inword-hamza.js";
import { qalunInWordHamzaPolicy } from "../src/riwayat/qalun/inword-hamza.js";

function result(text: string, verseRef = { surah: 2, ayah: 5 }) {
  const tokens = tokenize(text);
  const reading = resolveReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, "continue")));
  return inWordHamzaRules(withInWordHamzas({ ...reading, verseRef }, QALUN, qalunInWordHamzaPolicy));
}

describe("Qālūn's one-word hamzah policy", () => {
  it("softens all three second-vowel patterns with a separating alif", () => {
    for (const text of ["أَأَنذَرْتَ", "أَإِنَّ", "أَأُنْزِلَ"])
      expect(result(text)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", counts: 2, wajh: { selected: "soften-with-alif", options: ["soften-with-alif"] } }));
  });
  it("does not insert the alif in aʾimmah", () => {
    expect(result("أَئِمَّةً", { surah: 9, ayah: 12 })).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: { selected: "soften-without-alif", options: ["soften-without-alif"] } }));
    expect(result("أَئِمَّةً", { surah: 9, ayah: 12 })[0]?.counts).toBeUndefined();
  });
  it("leaves triple-hamzah verses and unrelated words to their own rules", () => {
    expect(result("أَأَنذَرْتَ", { surah: 20, ayah: 71 })).toEqual([]);
    expect(result("أَمَرَ")).toEqual([]);
  });
});
