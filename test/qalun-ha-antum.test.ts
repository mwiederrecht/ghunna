import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(text: string, counts: 2 | 4 = 2, stop = false) {
  const tokens = tokenize(text, { profile: "kfgqpc" }), params = { ...QALUN, maddMunfasil: counts };
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, stop ? "stop" : "continue")), { riwayah: params });
}

describe("Qālūn's hā antum", () => {
  it("retains the alif and softens the hamzah independently of its printed hint", () => {
    for (const text of ["هَٰا۬نتُمْ", "هَٰانتُمْ", "هَٰا۬نتُمْ هَٰؤُلَآءِ"]) {
      const reading = read(text);
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word: 0 }) }));
      expect(lexicalRules(reading)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalima", wajh: { selected: "tashil", options: ["tashil"] } }));
    }
  });
  it("offers two and four counts in connection and at a stop", () => {
    for (const counts of [2, 4] as const) for (const stop of [false, true]) {
      const reading = read("هَٰا۬نتُمْ", counts, stop);
      expect(maddRules(reading, { ...QALUN, maddMunfasil: counts })).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts,
        wajh: { selected: String(counts), options: ["2", "4"] } }));
    }
  });
  it("does not apply to a different pronominal form", () => {
    expect(read("هَٰا۬نتُنَّ").maddOverrides).toBeUndefined();
  });
});
