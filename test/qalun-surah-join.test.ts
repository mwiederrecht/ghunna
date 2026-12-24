import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateWithProfile } from "../src/riwayat/common/core.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { qalunSurahJoin } from "../src/riwayat/qalun/surah-join.js";

const profile = { inputProfile: "tanzil" as const, read: (text: string, input: Parameters<typeof resolveReading>[1]) => resolveReading(text, input), passes: [qalunSurahJoin] };
const riwayah = { ...QALUN, inputProfile: "tanzil" as const };
const verse = tokenize("نَعْبُدُ");

describe("Qālūn's surah boundaries", () => {
  it("names the three ways with basmalah at ordinary boundaries (107)", () => {
    for (const surah of [1, 2, 3]) expect(annotateWithProfile(verse, { riwayah, verseRef: { surah, ayah: 1 }, nextSurah: surah + 1 }, profile))
      .toContainEqual(expect.objectContaining({ rule: "surah-boundary", wajh: { selected: "basmalah-waqf-waqf", options: ["basmalah-waqf-waqf", "basmalah-waqf-wasl", "basmalah-wasl-wasl"] } }));
  });
  it("permits no basmalah before Barāʾah", () => {
    const result = annotateWithProfile(verse, { riwayah, verseRef: { surah: 8, ayah: 1 }, nextSurah: 9 }, profile);
    expect(result).toContainEqual(expect.objectContaining({ wajh: { selected: "waqf", options: ["waqf", "sakt", "wasl"] } }));
  });
  it("does not infer a boundary or cross an explicit stop", () => {
    expect(annotateWithProfile(verse, { riwayah }, profile)).toEqual([]);
    expect(annotateWithProfile(verse, { riwayah, verseRef: { surah: 1, ayah: 1 }, nextSurah: 2, mode: "stop" }, profile)).toEqual([]);
  });
});
