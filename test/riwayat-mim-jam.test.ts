import { describe, expect, it } from "vitest";
import { HAFS_SHATIBIYYAH, type RiwayahParams } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateWithProfile } from "../src/riwayat/common/core.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { mimJamRules, withMimJam } from "../src/riwayat/common/mim-jam.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { nasalRules } from "../src/riwayat/common/nasal.js";
import { stopRules } from "../src/riwayat/common/stops.js";

const profile = {
  inputProfile: "tanzil" as const,
  read: (text: string, input: Parameters<typeof resolveReading>[1]) => resolveReading(text, input),
  transforms: [(reading: Parameters<typeof withMimJam>[0], params: Parameters<typeof withMimJam>[1]) => withMimJam(reading, params, { isMimJam: (origin) => origin.word === 0 })],
  passes: [mimJamRules, maddRules, nasalRules, stopRules],
};
const params = { ...HAFS_SHATIBIYYAH, mimJam: "sila" as const, maddMunfasil: 2 };
const run = (text: string, opts: { stopAt?: number } = {}, selected: RiwayahParams = params) => annotateWithProfile(tokenize(text), { ...opts, riwayah: selected }, profile);

describe("table-selected mīm al-jamʿ", () => {
  it("links before moving sounds, including a separately lengthened hamzah", () => {
    for (const text of ["هُمْ بِهِ", "هُمْ أَنذَرْتَهُمْ", "هُمْ مَا"]) {
      expect(run(text)).toContainEqual(expect.objectContaining({ rule: "sila-mim-jam", wajh: { selected: "sila", options: ["sukun", "sila"] } }));
      expect(run(text, { stopAt: 0 }).some((a) => a.rule === "sila-mim-jam")).toBe(false);
    }
    expect(run("هُمْ أَنذَرْتَهُمْ")).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
    expect(run("هُمْ أَنذَرْتَهُمْ", {}, { ...params, maddMunfasil: 4 })).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 4 }));
    expect(run("هُمْ بِهِ").some((a) => a.rule === "ikhfa-shafawi")).toBe(false);
  });
  it("supports sukūn and leaves following hamzat waṣl unlinked", () => {
    const sukun = { ...params, mimJam: "sukun" as const };
    expect(run("هُمْ بِهِ", {}, sukun)).toContainEqual(expect.objectContaining({ rule: "ikhfa-shafawi" }));
    expect(run("هُمْ بِهِ", {}, sukun)).toContainEqual(expect.objectContaining({ rule: "sila-mim-jam", wajh: { selected: "sukun", options: ["sukun", "sila"] } }));
    expect(run("هُمْ ٱلْحَمْدُ").some((a) => a.rule === "sila-mim-jam")).toBe(false);
  });
  it("does not classify an unlisted mīm", () => {
    const unclassified = { ...profile, transforms: [(reading: Parameters<typeof withMimJam>[0], p: Parameters<typeof withMimJam>[1]) => withMimJam(reading, p, { isMimJam: () => false })] };
    expect(annotateWithProfile(tokenize("هُمْ بِهِ"), { riwayah: params }, unclassified).some((a) => a.rule === "sila-mim-jam")).toBe(false);
  });
  it("does not offer rawm or ishmām on a stopped plural mīm", () => {
    const result = run("هُمُ بِهِ", { stopAt: 0 });
    expect(result.some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
  });
});
