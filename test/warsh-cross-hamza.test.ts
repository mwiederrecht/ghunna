import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("Warsh two hamzahs across words", () => {
  const rules = (text: string) => annotate(text, { riwayah: WARSH_AZRAQ }).filter((a) => a.rule === "hamzatayn-kalimatayn");
  it("derives the same-vowel options from an independent word form", () => {
    for (const [text, length] of [["جَآءَ امْرُنَا", 6], ["جَآءَ احَدٞ", 2], ["اَ۬لسَّمَآءِ الَٰهٞ", 2], ["أَوْلِيَآءُۖ اوْلَٰٓئِكَ", 2]] as const) {
      const a = rules(text)[0]!;
      expect(a.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
      expect(a.counts).toBe(length);
      expect(rules(text.replace(/[۪ٓ۬۟]/gu, ""))).toHaveLength(1);
    }
    expect(annotate("جَآءَ احَدٞ", { riwayah: { ...WARSH_AZRAQ, doubleHamzaWords: "tashil" } }).find((a) => a.rule === "hamzatayn-kalimatayn")?.wajh?.selected).toBe("tashil");
  });
  it("uses the same default for matching vowels whether the second kasrah is written or omitted", () => {
    for (const text of ["السَّمَاءِ الَّا", "السَّمَاءِ اِلَّا"])
      expect(rules(text)[0]?.wajh?.selected).toBe("ibdal");
  });
  it("distinguishes the vowel combinations", () => {
    expect(rules("وَجَآءَ ا۪خْوَةُ")[0]?.wajh?.selected).toBe("tashil");
    expect(rules("جَآءَ اُ۟مَّةٗ")[0]?.wajh?.selected).toBe("tashil");
    expect(rules("نَشَآءُ اَ۬صَبْنَٰهُم")[0]?.wajh?.selected).toBe("ibdal-waw");
    expect(rules("اَ۬لسَّمَآءِ اَ۬وِ")[0]?.wajh?.selected).toBe("ibdal-ya");
    expect(rules("يَشَآءُ اِ۪لَىٰ")[0]?.wajh?.options).toEqual(["tashil", "ibdal-waw"]);
    expect(rules("اَ۬لْمَلَؤُاْ اَ۬فْتُونِے")[0]?.wajh?.selected).toBe("ibdal-waw"); // Written alif after the first hamzah is a silent carrier.
  });
  it("does not soften across a stop or a connecting hamzah", () => {
    expect(annotate("جَآءَ احَدٞ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((a) => a.rule === "hamzatayn-kalimatayn")).toBe(false);
    expect(rules("جَآءَ اَ۬لْقَمَرُ")).toHaveLength(0); // The article begins with hamzat al-waṣl.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses the preceding verse without extending the range outside this verse", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const result = annotateVerse(14, 30, { riwayah: WARSH_AZRAQ, corpus });
    const a = result.annotations.find((x) => x.rule === "hamzatayn-kalimatayn")!;
    expect(a.wajh?.selected).toBe("ibdal-waw");
    expect(a.range[0]).toBeGreaterThanOrEqual(0);
    expect(annotateVerse(14, 30, { riwayah: WARSH_AZRAQ, corpus, startFresh: true }).annotations.some((x) => x.rule === "hamzatayn-kalimatayn")).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses independent contexts where the second vowel is not written", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[5, 103], [9, 28], [12, 24]] as const) {
      const result = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus });
      expect(result.annotations.some((x) => x.rule === "hamzatayn-kalimatayn" && x.confidence === "certain" && x.wajh?.selected === "tashil")).toBe(true);
    }
  });
});
