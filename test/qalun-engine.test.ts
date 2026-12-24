import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { QALUN } from "../src/riwayah.js";
import { annotateQalunPartial } from "../src/riwayat/qalun/engine.js";
import { mergeReadings } from "../src/riwayat/common/modes.js";

function run(text: string, source: string, options: Parameters<typeof annotateQalunPartial>[1] = {}) {
  return annotateQalunPartial(tokenize(text, { profile: "kfgqpc" }), {
    alignedSourceWords: tokenize(source).words, verseRef: { surah: 2, ayah: 1 }, ...options,
  });
}

describe("experimental Qālūn pass composition", () => {
  it("uses shared nasal rules with the Qālūn reader", () => {
    for (const [target, source] of [["مَنْ يَّقُولُ", "مَنْ يَقُولُ"], ["مِنْ رَبِّهِمْ", "مِنْ رَبِّهِمْ"],
      ["مِنْ قَبْلُ", "مِنْ قَبْلُ"]] as const) {
      expect(run(target, source).some((a) => ["idgham-bighunnah", "idgham-bila-ghunnah", "ikhfa-haqiqi"].includes(a.rule))).toBe(true);
    }
    expect(run("مَنْ يَّقُولُ", "مَنْ يَقُولُ", { stopAt: 0 }).some((a) => a.rule === "idgham-bighunnah")).toBe(false);
  });
  it("includes the sourced anā option and respects an intervening stop", () => {
    expect(run("أَنَا أَخُوكَ", "أَنَا۠ أَخُوكَ")).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
    expect(run("أَنَا أَخُوكَ", "أَنَا۠ أَخُوكَ", { stopAt: 0 }).some((a) => a.name.english === "alif of anā")).toBe(false);
    expect(run("أَنَا نَذِيرٌ", "أَنَا۠ نَذِيرٌ").some((a) => a.name.english === "alif of anā")).toBe(false);
  });
  it("uses the selected plural-mīm link and its munfaṣil length", () => {
    const params = { ...QALUN, mimJam: "sila" as const, maddMunfasil: 4 };
    const text = "عَلَيْهِمْ أَنْعَمْتَ";
    const linked = run(text, text, { riwayah: params });
    expect(linked).toContainEqual(expect.objectContaining({ rule: "sila-mim-jam" }));
    expect(linked).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 4 }));
    const stopped = run(text, text, { riwayah: params, stopAt: 0 });
    expect(stopped.some((a) => a.rule === "sila-mim-jam" || a.rule === "madd-munfasil")).toBe(false);
    expect(run("عَلَيْهِمْ رَحْمَةٌ", "عَلَيْهِمْ رَحْمَةٌ", { riwayah: params }).some((a) => a.rule === "madd-munfasil")).toBe(false);
  });
  it("constructs both mode from concrete readings and checks the profile", () => {
    const target = "مِنْ قَبْلُ", source = "مِنْ قَبْلُ";
    expect(run(target, source, { mode: "both" })).toEqual(mergeReadings(run(target, source, { mode: "continue" }), run(target, source, { mode: "stop" })));
    expect(() => run(target, source, { riwayah: { ...QALUN, id: "other" } })).toThrow(RangeError);
    expect(() => run(target, source, { riwayah: { ...QALUN, noonYasin: "idgham" } })).toThrow(RangeError);
    expect(() => run(target, source, { riwayah: { ...QALUN, feminineOpenTaStop: "ha" } })).toThrow(RangeError);
  });
  it("uses the following verse's own alignment for a connected junction", () => {
    const opts = { followingText: "رَبِّهِمْ", alignedFollowingWords: tokenize("رَبِّهِمْ").words };
    const continued = run("مِنْ", "مِنْ", opts);
    expect(continued).toContainEqual(expect.objectContaining({ rule: "idgham-bila-ghunnah" }));
    expect(continued.every((a) => a.range[1] <= [..."مِنْ"].length)).toBe(true);
    expect(run("مِنْ", "مِنْ", { ...opts, mode: "stop" }).some((a) => a.rule === "idgham-bila-ghunnah")).toBe(false);
  });
  it("reads the opening nūn clearly in yā-sīn and nūn before wāw", () => {
    for (const [surah, target, source] of [[36, "يَسِٓ وَالْقُرْءَانِ", "يس وَٱلْقُرْءَانِ"],
      [68, "نُٓ وَالْقَلَمِ", "ن وَٱلْقَلَمِ"]] as const) {
      const opts = { verseRef: { surah, ayah: 1 } };
      expect(run(target, source, opts)).toContainEqual(expect.objectContaining({ rule: "izhar-mutlaq" }));
      expect(run(target, source, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-mutlaq")).toBe(false);
    }
    expect(run("طَسِٓ تِلْكَ", "طس تِلْكَ", { verseRef: { surah: 27, ayah: 1 } }))
      .toContainEqual(expect.objectContaining({ rule: "ikhfa-haqiqi" }));
  });
  it("merges the dhāl of akhadhta forms into tāʾ, only within that family", () => {
    for (const [target, source] of [["أَخَذْتُّمْ", "أَخَذْتُمْ"], ["أَخَذْتَّ", "أَخَذْتَ"],
      ["اَتَّخَذْتُّمُ", "ٱتَّخَذْتُمُ"]] as const) {
      for (const opts of [{ startFresh: true }, { mode: "stop" as const }]) {
        expect(run(target, source, opts)).toContainEqual(expect.objectContaining({ rule: "idgham-riwayah", idghamFamily: "mutajanisayn",
          citation: { text: "shatibiyyah", lines: [283] } }));
      }
    }
    expect(run("إِذْ تَبَرَّأَ", "إِذْ تَبَرَّأَ").some((a) => a.rule === "idgham-riwayah")).toBe(false);
  });
});
