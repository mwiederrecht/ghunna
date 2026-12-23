import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { pronominalHaStop } from "../src/riwayat/warsh/stop-vowel.js";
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

it("excludes al-Wāfī's other imperative junction vowels", () => {
  for (const text of ["وَأَنْذِرِ النَّاسَ", "وَاذْكُرِ اسْمَ رَبِّكَ", "وَانْحَرِ إِنَّ", "فَلْيَحْذَرِ الَّذِينَ"]) {
    const word = tokenize(text, { profile: "kfgqpc" }).words[0]!;
    const result = annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(result.some(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end), text).toBe(false);
  }
});

it.skipIf(!corpus)("does not offer rawm for the transferred vowel on inḥar", () => {
  const result = annotateVerse(108,2,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.some(a => a.rule === "waqf-vowel")).toBe(false);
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

it.skipIf(!corpus)("confirms an original case vowel before a sounded qaṭʿ hamzah", () => {
  const result = annotateVerse(1, 3, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence).toBe("certain");
});

it.skipIf(!corpus)("confirms grammatical endings before a connecting hamzah", () => {
  for (const [s,a] of [[1,4],[2,195],[3,15],[3,16],[3,58]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence, `${s}:${a}`).toBe("certain");
  }
});

it("keeps a matching short vowel unconfirmed before an initial alif", async () => {
  const { stopVowelConfidence } = await import("../src/riwayat/warsh/stop-vowel.js");
  const [word, next] = tokenize("قَدِ الْإِنسَانُ", { profile: "kfgqpc" }).words;
  const source = tokenize("قَدِ", { profile: "kfgqpc" }).words[0]!;
  expect(stopVowelConfidence(word!, source, next)).toBe("flagged");
});

it("uses an aligned fatḥ-tanwīn at a stop even without a following bāʾ", () => {
  const original = tokenize("سَبِيلًا").words[0]!;
  const result = annotate("سَبِيلاَ", { riwayah: WARSH_AZRAQ, mode: "stop", alignedSourceWords: [original] });
  expect(result.find(a => a.rule === "madd-iwad")?.confidence).toBe("certain");
});

it("recognizes al-Wāfī's pronominal hāʾ examples without treating root hāʾ as a suffix", () => {
  const options = (text: string, approach: "restricted" | "allow-all" = "restricted") =>
    annotate(text, { riwayah: { ...WARSH_AZRAQ, stopHaKinayah: approach }, mode: "stop" })
      .find(a => a.rule === "waqf-vowel")?.wajh?.options;
  expect(options("تَخْشَاهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("وَشَرَوْهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("وَشَرَوْهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("عَنْهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("لَدَيْهِ")).toEqual(["sukun", "rawm (allow-all)"]);
  expect(options("اِتَّخَذُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("اِقْتُلُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("دَخَلْتُمُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("أَنْزَلْنَاهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("إِنَّهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("اِنْهِ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(pronominalHaStop(tokenize("فَوَاكِهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("فَوَاكِهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("وُجُوهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("وُجُوهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("اَللَّهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("نَفْقَهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("نَفْقَهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("يَنْتَهِ")).toBeUndefined();
});

it.skipIf(!corpus)("recognizes sourced hāʾ pronouns in internal stops", () => {
  for (const [s, a, key, options] of [
    [2,16,"حوله",["sukun", "rawm", "ishmam"]],
    [2,22,"مثله",["sukun", "rawm (allow-all)"]],
    [2,26,"ميثقه",["sukun", "rawm (allow-all)"]],
    [2,27,"اليه",["sukun", "rawm (allow-all)"]],
  ] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
    const verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    expect(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options, key).toEqual(options);
  }
});

it.skipIf(!corpus)("recognizes the pronominal hāʾ of anzalnāhu in its Warsh spelling", () => {
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
  const verse = annotateVerse(97,1,base);
  const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w).startsWith("انزلن"))!;
  expect(word).toBeDefined();
  const stopped = annotateVerse(97,1,{ ...base, stopAt: word.index });
  expect(stopped.annotations.find(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end)?.wajh?.options)
    .toEqual(["sukun", "rawm", "ishmam"]);
});
