import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { annotateVerse } from "../src/verse.js";

describe("stopping on sourced pronominal hāʾ forms", () => {
  it("permits rawm and ishmām after fatḥah, alif or a consonantal sākin", () => {
    for (const text of ["لَهُۥ", "مِنْهُ", "زَوْجَهُۥ"]) {
      const riwayah = { ...WARSH_AZRAQ, stopVowel: "ishmam" as const };
      const a = annotate(text, { riwayah, mode: "stop" });
      expect(a.some((x) => x.rule === "ishmam" && x.citation.lines.includes(374) && x.confidence === "certain")).toBe(true);
      expect(a.some((x) => x.rule === "sila-ha-kinayah")).toBe(false);
    }
    const demonstrative = annotate("هَٰذِهِۦ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm", stopHaKinayah: "allow-all" }, mode: "stop" });
    // Abū Shāmah, p. 105 treats the demonstrative's hāʾ like the pronoun's,
    // so after kasrah only the wider opinion of 375 admits rawm.
    expect(demonstrative.some(a => a.rule === "rawm" && a.citation.lines.includes(370))).toBe(true);
    expect(demonstrative.some(a => a.rule === "sila-ha-kinayah")).toBe(false);
  });
  it("makes the two transmitted approaches explicit after kasrah or sākin yāʾ", () => {
    for (const text of ["بِهِۦ", "فِيهِ", "عَلَيْهِ"]) {
      const restricted = annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).find((x) => x.rule === "waqf-vowel")!;
      expect(restricted.wajh?.selected).toBe("sukun");
      expect(restricted.wajh?.options).toContain("rawm (allow-all)");
      expect(() => annotate(text, { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, mode: "stop" })).toThrow(/unavailable/);
      const permitted = annotate(text, { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm", stopHaKinayah: "allow-all" }, mode: "stop" });
      expect(permitted.some((x) => x.rule === "rawm" && x.citation.lines.includes(375))).toBe(true);
    }
  });
  it("keeps natural length under rawm and uses ʿāriḍ under sukūn", () => {
    const text = "قَتَلُوهُ";
    const both = annotate(text, { riwayah: WARSH_AZRAQ, mode: "both" });
    expect(both.some((x) => x.rule === "madd-tabii" && x.appliesIn === "wasl")).toBe(true);
    expect(both.some((x) => x.rule === "madd-arid-lissukun" && x.appliesIn === "waqf")).toBe(true);
    const rawm = annotate(text, { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm", stopHaKinayah: "allow-all" }, mode: "stop" });
    expect(rawm.some((x) => x.rule === "madd-tabii" && x.counts === 2)).toBe(true);
    expect(rawm.some((x) => x.rule === "madd-arid-lissukun")).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds three sourced stop forms in separate verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a, skeleton] of [[2, 101, "له"], [2, 59, "منه"], [21, 89, "زوجه"]] as const) {
      const word = tokenize(corpus.get(s, a)!, { profile: "kfgqpc" }).words.find((w) => tanwinSkeleton(w) === skeleton)!;
      const result = annotateVerse(s, a, { riwayah: { ...WARSH_AZRAQ, stopVowel: "ishmam" }, corpus, stopAt: word.index });
      expect(result.annotations.some((x) => x.rule === "ishmam" && x.range[0] >= word.start && x.range[1] <= word.end)).toBe(true);
    }
  });
});
