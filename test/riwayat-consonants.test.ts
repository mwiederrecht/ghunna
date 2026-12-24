import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";

describe("shared consonant mergers and qalqalah", () => {
  it("classifies same and neighboring consonant mergers", () => {
    for (const [text, rule] of [["قَدْ تَّبَيَّنَ", "idgham-mutajanisayn"], ["قُلْ رَبِّ", "idgham-mutaqaribayn"], ["اذْهَب بِّهِ", "idgham-mithlayn"]] as const) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
      expect(annotateShared(tokenize(text), { stopAt: 0 }).some((a) => a.rule === rule)).toBe(false);
    }
  });
  it("pronounces unmerged qalqalah and suppresses its small form at a merger", () => {
    for (const text of ["أَجْرٌ", "يَطْبَعُ", "يَقْطَعُ"]) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === "qalqalah-sughra")).toEqual(annotate(text).filter((a) => a.rule === "qalqalah-sughra"));
    }
    expect(annotateShared(tokenize("قَدْ تَّبَيَّنَ")).some((a) => a.rule === "qalqalah-sughra")).toBe(false);
    expect(annotateShared(tokenize("خَلَقَ"), { mode: "stop" }).some((a) => a.rule === "qalqalah-kubra")).toBe(true);
  });
  it("merges a final līn wāw into a following wāw (Ghayth, ʿaṣaw wa-kānū)", () => {
    expect(annotateShared(tokenize("عَصَوا۟ وَّكَانُوا۟")).some((a) => a.rule === "idgham-mithlayn")).toBe(true);
    expect(annotateShared(tokenize("بِأَييِّكُمُ")).some((a) => a.rule === "idgham-mithlayn")).toBe(true);
  });
  it("marks the actual tanwīn or consonant and its merger partner", () => {
    const raw = (text: string) => { const verse = tokenize(text); return resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))); };
    const tanwin = withMergerPartners(raw("عَلِيمٌ رَّحِيمٌ"), HAFS_MERGER_PAIRS);
    expect(tanwin.items).toContainEqual(expect.objectContaining({ kind: "tanwin", mergedInto: expect.objectContaining({ word: 1 }) }));
    expect(tanwin.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0631, mergedFrom: [expect.objectContaining({ word: 0 })] }));
    const joined = withMergerPartners({ ...raw("مِنْ"), following: raw("وَلِيٍّ") }, HAFS_MERGER_PAIRS);
    expect(joined.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0646, mergedInto: expect.objectContaining({ source: "following" }) }));
  });
});
