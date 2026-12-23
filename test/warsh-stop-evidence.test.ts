import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

describe.skipIf(!corpus)("independent evidence for stopping", () => {
  it("confirms fatḥ-tanwīn in the four endings before bāʾ", () => {
    for (const [surah, ayah] of [[4,136], [4,156], [25,10], [48,11]] as const) {
      const result = annotateVerse(surah, ayah, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
      const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
      const annotation = result.annotations.find(a => a.rule === "madd-iwad" && a.range[0] >= word.start);
      expect(annotation?.confidence, `${surah}:${ayah}`).toBe("certain");
      expect(annotation?.counts).toBe(2);
    }
  });
  it("does not treat a standalone single fatḥah as proven tanwīn", () => {
    const result = annotate("سَبِيلاَ بَصِيرًا", { riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(result.find(a => a.rule === "madd-iwad")?.confidence).not.toBe("certain");
  });
  it("finds the two named pronominal hāʾ forms in their Warsh spellings", () => {
    for (const [surah, ayah, skeleton] of [[12, 20, "وشروه"], [33, 37, "تخشيه"]] as const) {
      const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
      const verse = annotateVerse(surah, ayah, base);
      const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === skeleton)!;
      expect(word, `${surah}:${ayah}`).toBeDefined();
      const result = annotateVerse(surah, ayah, { ...base, stopAt: word.index });
      expect(result.annotations.some(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end), `${surah}:${ayah}`).toBe(true);
    }
  });
});

it("excludes the passing kasrah in the imperative falyanẓur", () => {
  const result = annotate("فَلْيَنْظُرِ الْإِنسَانُ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(result.some(a => a.rule === "waqf-vowel")).toBe(false);
  expect(() => annotate("فَلْيَنْظُرِ الْإِنسَانُ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, stopAt: 0 })).toThrow(RangeError);
});

it.skipIf(!corpus)("confirms the stop-induced madd on ānin", () => {
  const result = annotateVerse(55, 43, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
  expect(result.annotations.find(a => a.rule === "madd-arid-lissukun" && a.range[0] >= word.start)?.confidence).toBe("certain");
});

it.skipIf(!corpus)("confirms an aligned original final ḍammah when no junction can introduce it", () => {
  const result = annotateVerse(2, 31, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence).toBe("certain");
});

it("keeps a matching short vowel unconfirmed before an initial alif", async () => {
  const { stopVowelConfidence } = await import("../src/riwayat/warsh/stop-vowel.js");
  const [word, next] = tokenize("قَدِ الْإِنسَانُ", { profile: "kfgqpc" }).words;
  const source = tokenize("قَدِ", { profile: "kfgqpc" }).words[0]!;
  expect(stopVowelConfidence(word!, source, next)).toBe("flagged");
});

it("recognizes al-Wāfī's pronominal hāʾ examples without treating root hāʾ as a suffix", () => {
  const options = (text: string, approach: "restricted" | "allow-all" = "restricted") =>
    annotate(text, { riwayah: { ...WARSH_AZRAQ, stopHaKinayah: approach }, mode: "stop" })
      .find(a => a.rule === "waqf-vowel")?.wajh?.options;
  expect(options("تَخْشَاهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("وَشَرَوْهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("وَشَرَوْهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("فَوَاكِهُ")).toBeUndefined();
});
