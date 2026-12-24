import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { inclinationRules, withInclinations } from "../src/riwayat/common/inclination.js";
import { qalunInclinationPolicy } from "../src/riwayat/qalun/inclination.js";
import { raRules } from "../src/riwayat/common/ra.js";

function read(text: string, taqlil = false, mode: "continue" | "stop" = "continue") {
  const tokens = tokenize(text), params = { ...QALUN, tawrah: taqlil ? "taqlil" as const : "fath" as const };
  const reading = resolveReading(text, readingInput(tokens, boundariesFor(tokens, { startFresh: true }, mode)));
  return withInclinations(reading, qalunInclinationPolicy(params));
}

describe("Qālūn's al-tawrāh", () => {
  it("offers fatḥ and taqlīl throughout the word's inflected forms", () => {
    for (const text of ["ٱلتَّوْرَاةَ", "بِٱلتَّوْرَاةِ", "وَٱلتَّوْرَاةُ"]) {
      expect(inclinationRules(read(text))).toContainEqual(expect.objectContaining({ wajh: { selected: "fath", options: ["fath", "taqlil"] } }));
      expect(inclinationRules(read(text, true, "stop"))).toContainEqual(expect.objectContaining({ wajh: { selected: "taqlil", options: ["fath", "taqlil"] } }));
      expect(read(text, true).items).toContainEqual(expect.objectContaining({ kind: "vowel", quality: "taqlil" }));
    }
  });
  it("does not match an unrelated article word", () => {
    expect(inclinationRules(read("ٱلتَّوْبَةَ"))).toEqual([]);
  });
  it("inclines hār with full imālah, including at a stop", () => {
    for (const mode of ["continue", "stop"] as const) {
      const reading = read("هَارٍ", false, mode);
      expect(inclinationRules(reading)).toContainEqual(expect.objectContaining({ rule: "imala-kubra", wajh: { selected: "imala", options: ["imala"] } }));
      expect(raRules(reading).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    }
    expect(inclinationRules(read("نَارٍ"))).toEqual([]);
  });
});
