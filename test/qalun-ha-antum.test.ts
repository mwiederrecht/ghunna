import { describe, expect, it } from "vitest";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

function read(text: string, params: RiwayahParams = QALUN, stop = false) {
  const tokens = tokenize(text, { profile: "kfgqpc" });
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
  // Ghayth on Āl ʿImrān 66 and 119; al-Nashr on hāntum hāʾulāʾi: whoever
  // shortens the separated madd has 2 here; whoever lengthens it has 2 or 4.
  it("is never longer than the separated madd, joined and stopped", () => {
    for (const text of ["هَٰا۬نتُمْ", "هَٰا۬نتُمْ هَٰؤُلَآءِ"]) for (const stop of [false, true]) for (const [params, length, options] of [
      [{ maddMunfasil: 2 }, 2, ["2", "4"]], [{ maddMunfasil: 4 }, 4, ["2", "4"]], [{ maddMunfasil: 4, haAntum: 2 }, 2, ["2", "4"]]] as const) {
      const all = { ...QALUN, ...params };
      const madd = maddRules(read(text, all, stop), all).find(i => i.rule === "madd-munfasil");
      expect(madd).toMatchObject({ counts: length, wajh: { selected: String(length), options } });
      expect(madd!.derivation).toContain("both this and the separated madd 2; this 2 and the separated madd 4; both 4");
    }
    expect(() => read("هَٰا۬نتُمْ", { ...QALUN, haAntum: 4 })).toThrow(RangeError);
  });
  it("does not apply to a different pronominal form", () => {
    expect(read("هَٰا۬نتُنَّ").maddOverrides).toBeUndefined();
  });
});
