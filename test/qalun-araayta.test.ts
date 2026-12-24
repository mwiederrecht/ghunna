import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(text: string, stop = false) {
  const tokens = tokenize(text, { profile: "kfgqpc" });
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, stop ? "stop" : "continue")), {});
}

describe("Qālūn's interrogative araʾayta", () => {
  it("softens the medial hamzah in the cited inflections", () => {
    for (const text of ["أَرَٰ۬يْتَ", "أَفَرَٰ۬يْتُمْ", "أَرَٰ۬يْتَكَ"]) for (const stop of [false, true]) {
      const reading = read(text, stop);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened" }));
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", citation: { text: "shatibiyyah", lines: [638] } }));
    }
  });
  it("does not depend on the treatment mark or apply to ordinary raʾayta", () => {
    expect(read("أَرَٰيْتَ").items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened" }));
    expect(read("رَءَيْتَ").items.some((item) => item.kind === "unresolved")).toBe(true);
  });
});
