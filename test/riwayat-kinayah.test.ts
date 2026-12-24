import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateWithProfile } from "../src/riwayat/common/core.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { stopRules } from "../src/riwayat/common/stops.js";

const profile = {
  inputProfile: "tanzil" as const,
  read: (text: string, input: Parameters<typeof resolveReading>[1]) => resolveReading(text, input),
  transforms: [(reading: Parameters<typeof withHaKinayah>[0]) => withHaKinayah(reading, { isKinayah: (origin) => origin.word === 0 })],
  passes: [haKinayahRules, maddRules, stopRules],
};
const annotate = (text: string, opts: { stopAt?: number; startFresh?: boolean } = {}) => annotateWithProfile(tokenize(text), opts, profile);

describe("table-selected hāʾ al-kināyah", () => {
  it("derives ṣilah between moving sounds without relying on a small written vowel", () => {
    for (const text of ["لَهُ مَا", "بِهِ إِنَّ", "إِنَّهُ كَانَ"]) {
      expect(annotate(text)).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
      expect(annotate(text, { stopAt: 0 }).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
    }
    expect(annotate("بِهِ إِنَّ")).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 4 }));
    expect(annotate("بِهِۦ إِنَّ")).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah" }));
  });
  it("does not insert ṣilah after a sākin or before a sākin", () => {
    for (const text of ["فِيهِ هُدًى", "عَلَيْهِ نَارٌ", "لَهُ ٱلْمُلْكُ"])
      expect(annotate(text).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
  });
  it("requires an explicit lexical classification", () => {
    const unclassified = { ...profile, transforms: [(reading: Parameters<typeof withHaKinayah>[0]) => withHaKinayah(reading, { isKinayah: () => false })] };
    expect(annotateWithProfile(tokenize("لَهُ مَا"), { startFresh: true }, unclassified).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
  });
  it("retains explicitly supplied named alternatives", () => {
    const selectable = { ...profile, transforms: [(reading: Parameters<typeof withHaKinayah>[0]) => withHaKinayah(reading, {
      isKinayah: () => true, choice: () => ({ selected: "sila", options: ["sila", "qasr"] }),
    })] };
    expect(annotateWithProfile(tokenize("فِيهِ هُدًى"), {}, selectable)).toContainEqual(expect.objectContaining({
      rule: "sila-ha-kinayah", wajh: { selected: "sila", options: ["sila", "qasr"] },
    }));
  });
  it("applies the two sourced stop approaches to pronominal hāʾ", () => {
    expect(annotateWithProfile(tokenize("لَهُ"), { mode: "stop" }, profile).some((a) => a.rule === "ishmam")).toBe(true);
    expect(annotateWithProfile(tokenize("بِهِ"), { mode: "stop" }, profile).some((a) => a.rule === "rawm")).toBe(false);
    expect(annotateWithProfile(tokenize("بِهِ"), { mode: "stop" }, profile)).toContainEqual(expect.objectContaining({ rule: "waqf-vowel", wajh: { selected: "restricted", options: ["restricted", "allow-all"] } }));
    expect(annotateWithProfile(tokenize("فِيهِ"), { mode: "stop" }, profile).some((a) => a.rule === "rawm")).toBe(false);
    const all = { ...profile, transforms: [(reading: Parameters<typeof withHaKinayah>[0]) => withHaKinayah(reading, { isKinayah: () => true, stopApproach: "allow-all" })] };
    expect(annotateWithProfile(tokenize("بِهِ"), { mode: "stop" }, all).some((a) => a.rule === "rawm")).toBe(true);
    expect(annotateWithProfile(tokenize("بِهِ"), { mode: "stop" }, all)).toContainEqual(expect.objectContaining({ rule: "waqf-vowel", wajh: { selected: "allow-all", options: ["restricted", "allow-all"] } }));
  });
});
