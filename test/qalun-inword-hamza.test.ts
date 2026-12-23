import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { inWordHamzaRules, withInWordHamzas } from "../src/riwayat/common/inword-hamza.js";
import { qalunInWordHamzaPolicy } from "../src/riwayat/qalun/inword-hamza.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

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
    expect(result("أَأَأَنذَرْتَ", { surah: 20, ayah: 71 })).toEqual([]);
    expect(result("أَأَنذَرْتَ", { surah: 20, ayah: 71 })).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima" }));
    expect(result("أَمَرَ")).toEqual([]);
  });
  it("recovers a written separating alif and softened hamzah without a printed hint", () => {
    for (const [target, source] of [["ءَٰا۬نذَرْتَ", "ءَأَنذَرْتَ"], ["ءَٰا۬سْلَمْتُمْ", "ءَأَسْلَمْتُمْ"], ["ءَٰا۬قْرَرْتُمْ", "ءَأَقْرَرْتُمْ"],
      ["أَٰوْ۟نَبِّئُكُم", "أَؤُنَبِّئُكُمْ"]] as const) {
      for (const text of [target, target.replace(/[۬۟]/gu, "")]) {
        const tokens = tokenize(text, { profile: "kfgqpc" });
        const resolved = qalunReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, "continue")), { alignedSourceWords: tokenize(source).words });
        const reading = withInWordHamzas({ ...resolved, verseRef: { surah: 2, ayah: 5 } }, QALUN, qalunInWordHamzaPolicy);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items.filter((item) => item.kind === "vowel" && item.cause === "hamza-fasl")).toHaveLength(1);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ letter: 2 }) }));
        expect(inWordHamzaRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", counts: 2 }));
      }
    }
  });
  it("recovers the softened aʾimmah hamzah without adding an alif", () => {
    for (const target of ["أَي۪مَّةَ", "أَيمَّةَ"]) {
      const tokens = tokenize(target, { profile: "kfgqpc" });
      const resolved = qalunReading(target, readingInput(tokens, boundariesFor(tokens, {}, "continue")), { alignedSourceWords: tokenize("أَئِمَّةَ").words });
      const reading = withInWordHamzas({ ...resolved, verseRef: { surah: 9, ayah: 12 } }, QALUN, qalunInWordHamzaPolicy);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened" }));
      expect(reading.items.some((item) => item.kind === "vowel" && item.cause === "hamza-fasl")).toBe(false);
      expect(inWordHamzaRules(reading)).toContainEqual(expect.objectContaining({ wajh: { selected: "soften-without-alif", options: ["soften-without-alif"] } }));
    }
  });
});
