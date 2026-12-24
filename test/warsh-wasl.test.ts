import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { existsSync, readFileSync } from "node:fs";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("connecting alif of the definite article", () => {
  it("derives it from the article without reading the starting-vowel sign", () => {
    for (const text of ["اِ۬لْحَمْدُ", "اَ۬لرَّحْمَٰنِ", "وَالذِينَ"]) {
      for (const value of [text, text.replace("۬", "")]) {
        const a = annotate(value, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "hamzat-wasl")!;
        expect(a.confidence).toBe("certain");
      }
    }
    expect(annotate("اِلْتَقَىٰ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "hamzat-wasl")).toBe(true); // verbal connecting hamzah, not an article
  });
  it("sounds an initial alif at a fresh start", () => {
    const opts = { riwayah: WARSH_AZRAQ };
    expect(annotate("اِ۬لْحَمْدُ", { ...opts, startFresh: true }).some((x) => x.rule === "hamzat-wasl" && x.derivation.includes("starting"))).toBe(true);
    expect(annotate("قُلْ اِ۬لْحَمْدُ", { ...opts, stopAt: 0 }).some((x) => x.rule === "hamzat-wasl" && x.derivation.includes("starting"))).toBe(true);
    expect(annotate("وَالذِينَ", { ...opts, startFresh: true }).some((x) => x.rule === "hamzat-wasl")).toBe(true); // the prefix is pronounced first
  });
  it("distinguishes moon and sun article lām", () => {
    for (const text of ["اِ۬لْحَمْدُ", "اَ۬لْقَمَرُ", "بِالْيَوْمِ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "lam-qamariyyah")).toBe(true);
    }
    for (const text of ["اَ۬لرَّحْمَٰنِ", "اَ۬لنَّاسُ", "وَالشَّمْسِ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "lam-shamsiyyah")).toBe(true);
    }
    expect(annotate("اِلْتَقَىٰ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "lam-shamsiyyah" || a.rule === "lam-qamariyyah")).toBe(false);
    for (const text of ["اُ۬ليْلَ", "اَ۬ليْلِ", "اُ۬لشَفَٰعَةُ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "hamzat-wasl")).toBe(true);
      expect(a.some((x) => x.rule === "lam-shamsiyyah")).toBe(true);
    }
  });
  it("recognizes sourced verbal waṣl with a positionally sākin consonant", () => {
    for (const text of ["اُ۟نظُرْ", "اِ۟نصُرْنِے", "اُ۟نقُصْ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(true);
      expect(annotate(text.replace("۟", ""), { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, startFresh: true }).some((a) => a.rule === "hamzat-wasl" && a.derivation.includes("starting"))).toBe(true);
    }
    expect(annotate("أَنصَارٞ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // Initial qaṭʿ hamzah.
  });
  it("preserves waṣl identification when the verb's final vowel changes at a junction", () => {
    for (const text of ["اُ۟سْكُنَ اَنتَ", "اَ۟تُّبِعُواْ قَالُواْ", "اِ۟نصُرْنِے قَالَ", "اَ۪صْطَف۪ىٰ قَالَ", "اِ۪هْتَد۪ىٰ قَالَ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl" && a.confidence === "flagged")).toBe(true);
    }
    expect(annotate("أَكْرِمَ قَالَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // This initial hamzah is qaṭʿ.
  });
  it("identifies Nāfiʿ's connecting hamzah in isri and related forms", () => {
    expect(annotate("أَنِ اِ۪سْرِ بِعِبَادِي", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl" && a.confidence === "certain")).toBe(true);
    // Al-Wāfī on 171–175 names iʾti; ittakhadhtum still needs its aligned original.
    for (const [text, confidence] of [["اُ۪يتِنَا قَالَ", "certain"], ["اَ۪تَّخَذتُّمُ قَالَ", "flagged"]] as const) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl" && a.confidence === confidence)).toBe(true);
    }
    expect(annotate("أَنِ اِ۪سْرِ بِعِبَادِي", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl" && a.citation.lines.includes(765))).toBe(true);
    expect(annotate("أَجْعَلُ قَالَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // Initial qaṭʿ and a moving last consonant.
  });
  it("distinguishes continuation and the two fresh starts on a naql article", () => {
    for (const text of ["اُ۬لَاخِرَةُ", "اِ۬لَارْضِ", "اَ۬لَايَٰتِ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(true);
      expect(annotate(text.replace("۬", ""), { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, startFresh: true }).some((a) => a.rule === "hamzat-wasl" && a.derivation.includes("starting"))).toBe(true);
      expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, startOnNaqlArticle: "lam" }, startFresh: true }).some((a) => a.rule === "hamzat-wasl")).toBe(true);
    }
    expect(annotate("أَلَا", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // The particle alā is not a naql article.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("identifies independently sourced plural imperatives", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 20], [2, 33], [2, 39]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "hamzat-wasl" && x.confidence === "certain")).toBe(true);
    }
    expect(annotate("اَخْرَجَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // finite qatʿ-hamzah verb, not the plural imperative
    for (const text of ["اَتْلُ", "اَجْعَلُ", "اَخْرِجْ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "hamzat-wasl")).toBe(false); // qaṭʿ or a homograph that cannot be decided safely here
    }
  });
});
