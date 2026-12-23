import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(target: string, source?: string, startFresh = false) {
  const tokens = tokenize(target, { profile: "kfgqpc" });
  const alignedSourceWords = source ? tokenize(source).words : undefined;
  return qalunReading(target, readingInput(tokens, boundariesFor(tokens, { startFresh }, "continue")),
    alignedSourceWords ? { alignedSourceWords } : {});
}

describe("conservative Qālūn reading", () => {
  it("uses an aligned source to identify connecting alif without outcome hints", () => {
    for (const [target, source] of [["اَلْحَمْدُ", "ٱلْحَمْدُ"], ["اَلرَّحْمَٰنِ", "ٱلرَّحْمَٰنِ"], ["اِهْدِنَا", "ٱهْدِنَا"]] as const) {
      expect(read(target, source).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "omitted" }));
      expect(read(target, source, true).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized" }));
    }
  });
  it("does not assume an unmatched or different word has the Ḥafṣ pronunciation", () => {
    expect(read("رَحِيمٌ").items.some((x) => x.kind === "unresolved")).toBe(true);
    expect(read("رَحِيمٌ", "رَحِيمٍ").items.some((x) => x.kind === "unresolved")).toBe(true);
    expect(read("رَحِيمٌ", "رَحِيمٌ").items.some((x) => x.kind === "unresolved")).toBe(false);
  });
  it("does not apply Ḥafṣ's lexical sīn substitution to Qālūn", () => {
    const reading = read("يَبْصُطُ", "يَبْصُطُ");
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0635 }));
    expect(reading.items.some((x) => x.kind === "consonant" && x.base === 0x0633 && x.sourceBase === 0x0635)).toBe(false);
  });
});
