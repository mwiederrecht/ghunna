import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossVerseJunction } from "../src/riwayat/common/verse-junction.js";

describe("shared joins between verses", () => {
  it("derives nūn, tanwīn and mīm rules from the next verse", () => {
    for (const [text, followingText, rule] of [["مِنْ", "هَادٍ", "izhar-halqi"], ["عَلِيمٌ", "رَحِيمٌ", "idgham-bila-ghunnah"], ["هُمْ", "بِهِ", "ikhfa-shafawi"]] as const) {
      const result = annotateShared(tokenize(text), { followingText });
      expect(result).toContainEqual(expect.objectContaining({ rule }));
      expect(result.every((a) => a.range[0] >= 0 && a.range[1] <= [...text].length)).toBe(true);
      expect(annotateShared(tokenize(text), { followingText, mode: "stop" }).some((a) => a.rule === rule)).toBe(false);
      expect(annotateShared(tokenize(text), { followingText, stopAt: 0 }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("derives mergers, qalqalah and separate madd across the boundary", () => {
    for (const [text, followingText, rule] of [["قَدْ", "تَبَيَّنَ", "idgham-mutajanisayn"], ["أَحَدْ", "قَالَ", "qalqalah-sughra"], ["فِى", "أَنْفُسِكُمْ", "madd-munfasil"]] as const) {
      expect(annotateShared(tokenize(text), { followingText })).toContainEqual(expect.objectContaining({ rule }));
      expect(annotateShared(tokenize(text), { followingText, mode: "stop" }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("builds both mode from the two readings and does not invent absent context", () => {
    const text = "مِنْ";
    expect(annotateShared(tokenize(text)).some((a) => a.rule === "iqlab")).toBe(false);
    expect(annotateShared(tokenize(text), { followingText: "بَعْدِ", mode: "both" }))
      .toContainEqual(expect.objectContaining({ rule: "iqlab", appliesIn: "wasl" }));
  });
  it("resolves vowel hiatus and linking nūn before waṣl across the verse", () => {
    const read = (text: string) => { const tokens = tokenize(text); return resolveReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue"))); };
    const join = (text: string, following: string) => crossVerseJunction({ ...read(text), following: read(following) });
    expect(join("فِى", "ٱلْبَيْتِ").items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "madd-before-wasl" }));
    expect(join("عَلِيمٌ", "ٱلْبَيْتِ").items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "kasra" }));
    expect(join("مِنْ", "ٱلْبَيْتِ").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", cause: "wasl-surface" }));
    expect(join("إِنْ", "ٱلْبَيْتِ").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", cause: "wasl-surface" }));
  });
});
