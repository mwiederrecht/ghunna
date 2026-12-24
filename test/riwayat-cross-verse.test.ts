import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossVerseJunction } from "../src/riwayat/common/verse-junction.js";
import { HAFS_SHATIBIYYAH, QALUN } from "../src/riwayah.js";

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
  it("chooses the joining vowel from the recitation and following word", () => {
    const read = (text: string) => { const tokens = tokenize(text); return resolveReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue"))); };
    const join = (text: string, next: string, params = QALUN) => crossVerseJunction({ ...read(text), following: read(next) }, params);
    expect(join("عَلِيمٌ", "ٱدْعُوا۟").items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "damma" }));
    expect(join("عَلِيمٌ", "ٱمْشُوا۟").items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "kasra" }));
    expect(join("عَلِيمٌ", "ٱدْعُوا۟", HAFS_SHATIBIYYAH).items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "kasra" }));
    expect(join("لَكُمْ", "ٱلْحَمْدُ").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", cause: "wasl-surface" }));
    expect(join("قَدْ", "ٱدْعُوا۟").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", cause: "wasl-surface" }));
  });
  it("uses connected preceding sounds for the divine name and honors a fresh start", () => {
    const name = tokenize("ٱللَّهُ");
    for (const precedingText of ["عَلِيمٌ", "فِى"]) {
      expect(annotateShared(name, { precedingText }).some((a) => a.rule === "lam-jalalah-tarqiq")).toBe(true);
      expect(annotateShared(name, { precedingText, startFresh: true }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    }
    expect(annotateShared(name, { precedingText: "قَالَ" }).some((a) => a.rule === "lam-jalalah-tafkhim")).toBe(true);
  });
  it("joins sūrahs only when the selected boundary permits direct continuation", () => {
    const verse = tokenize("مِنْ"), opts = { followingText: "هَادٍ", verseRef: { surah: 1, ayah: 7 }, nextSurah: 2 };
    expect(annotateShared(verse, { ...opts, riwayah: { ...HAFS_SHATIBIYYAH, surahBoundary: "basmalah" } }).some((a) => a.rule === "izhar-halqi")).toBe(false);
    expect(annotateShared(verse, { ...opts, riwayah: { ...HAFS_SHATIBIYYAH, surahBoundary: "wasl" } }).some((a) => a.rule === "izhar-halqi")).toBe(true);
    expect(annotateShared(verse, { ...opts, nextSurah: 9, riwayah: { ...HAFS_SHATIBIYYAH, surahBoundary: "wasl", beforeBaraa: "waqf" } }).some((a) => a.rule === "izhar-halqi")).toBe(false);
    expect(annotateShared(verse, { ...opts, nextSurah: 9, riwayah: { ...HAFS_SHATIBIYYAH, beforeBaraa: "wasl" } }).some((a) => a.rule === "izhar-halqi")).toBe(true);
  });
  it("gives both lengths for the opening mīm before the divine name", () => {
    const text = "الٓمٓ", opts = { verseRef: { surah: 3, ayah: 1 }, followingText: "ٱللَّهُ" };
    const result = annotateShared(tokenize(text), opts);
    expect(result).toContainEqual(expect.objectContaining({ rule: "madd-lazim-harfi-mukhaffaf", counts: 6, wajh: { selected: "6", options: ["6", "2"] } }));
    expect(annotateShared(tokenize(text), { ...opts, riwayah: { ...HAFS_SHATIBIYYAH, openingMimNaql: 2 } }))
      .toContainEqual(expect.objectContaining({ rule: "madd-lazim-harfi-mukhaffaf", counts: 2, wajh: { selected: "2", options: ["6", "2"] } }));
    expect(annotateShared(tokenize(text), { ...opts, mode: "stop" }).some((a) => a.wajh?.options.includes("2"))).toBe(false);
    expect(annotateShared(tokenize("ٱللَّهُ"), { verseRef: { surah: 3, ayah: 2 }, precedingText: text }))
      .toContainEqual(expect.objectContaining({ rule: "lam-jalalah-tafkhim" }));
  });
});
