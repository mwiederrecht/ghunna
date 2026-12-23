import { describe, expect, it } from "vitest";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossHamzaRules, withCrossHamzas, type CrossHamzaPolicy } from "../src/riwayat/common/cross-hamza.js";
import { maddRules } from "../src/riwayat/common/madd.js";

const policy: CrossHamzaPolicy = (first, second) => {
  if (first.vowel === "fatha" && second.vowel === "fatha") return { first: "omit", second: "keep", selected: "elision", options: ["elision"], poemLines: [202, 204], precedingMadd: { rule: "madd-munfasil", selected: 2, options: [2, 4], through: "second" } };
  if (first.vowel === "kasra" && second.vowel === "kasra") return { first: "soften-ya", second: "keep", selected: "soften-first", options: ["soften-first"], poemLines: [204] };
  if (first.vowel === "damma" && second.vowel === "fatha") return { first: "keep", second: "replace-waw", selected: "replace-second", options: ["replace-second"], poemLines: [209, 211] };
  return undefined;
};
function read(text: string, stopAt?: number) {
  const tokens = tokenize(text), boundaries = boundariesFor(tokens, stopAt === undefined ? {} : { stopAt }, "continue");
  return withCrossHamzas(resolveReading(text, readingInput(tokens, boundaries)), HAFS_SHATIBIYYAH, policy);
}

describe("table-driven two-word hamzah treatments", () => {
  it("records elision, softening and replacement on their source positions", () => {
    const elision = read("جَآءَ أَمْرُنَا");
    expect(elision.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "omitted" }));
    expect(crossHamzaRules(elision)).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalimatayn" }));
    expect(maddRules(elision, HAFS_SHATIBIYYAH)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2, wajh: { selected: "2", options: ["2", "4"] } }));
    expect(read("مِنَ ٱلسَّمَآءِ إِنَّ").items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened" }));
    expect(read("نَشَآءُ أَصَبْنَا").items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced" }));
  });
  it("does not apply across a stop or to a connecting hamzah", () => {
    expect(crossHamzaRules(read("جَآءَ أَمْرُنَا", 0))).toEqual([]);
    expect(crossHamzaRules(read("شَآءَ ٱللَّهُ"))).toEqual([]);
    expect(crossHamzaRules(read("ءَا أَمْرُنَا"))).toEqual([]);
  });
  it("resolves a following verse without making its offsets local", () => {
    const raw = (text: string, stop = false) => {
      const tokens = tokenize(text);
      return resolveReading(text, readingInput(tokens, boundariesFor(tokens, {}, stop ? "stop" : "continue")));
    };
    const current = "جَآءَ", next = "أَمْرُنَا";
    const result = withCrossHamzas({ ...raw(current), following: raw(next) }, HAFS_SHATIBIYYAH, policy);
    expect(result.crossHamzas).toContainEqual(expect.objectContaining({ second: expect.objectContaining({ source: "following" }) }));
    expect(crossHamzaRules(result)).toContainEqual(expect.objectContaining({ range: [4, [...current].length] }));
    expect(maddRules(result, HAFS_SHATIBIYYAH)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
    const replaced = withCrossHamzas({ ...raw("نَشَآءُ"), following: raw("أَصَبْنَا") }, HAFS_SHATIBIYYAH, policy);
    expect(replaced.following?.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced" }));
    expect(withCrossHamzas({ ...raw(current, true), following: raw(next) }, HAFS_SHATIBIYYAH, policy).crossHamzas).toHaveLength(0);
  });
});
