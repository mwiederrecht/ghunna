import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import type { Annotation } from "../src/annotation.js";
import { RECITATION_RULE_META } from "../src/index.js";
import { RECITATION_RULE_META as CORE_RECITATION_RULE_META } from "../src/core.js";

const corpusPath = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = () => loadRiwayahCorpus(JSON.parse(readFileSync(corpusPath, "utf8")));

describe.skipIf(!existsSync(corpusPath))("source-confirmed farsh corrections", () => {
  it("distinguishes the noun bīs at 7:165 from the verb biʾsa", () => {
    const v = annotateVerse(7, 165, { riwayah: WARSH_AZRAQ, corpus: corpus() });
    const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "بيس")!;
    expect(word).toBeDefined();
    expect(v.annotations.filter(a => a.rule === "ibdal-hamzah" && a.range[0] >= word.start && a.range[1] <= word.end)).toEqual([]);
    expect(v.annotations.some(a => a.rule === "madd-tabii" && a.counts === 2 && a.range[0] >= word.start && a.range[1] <= word.end)).toBe(true);
    expect(annotate("وَبِيسَ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "ibdal-hamzah" && a.citation.lines.includes(222))).toBe(true);
  });
  it("does not merge the disputed spelling seat in bi-ayyikum", () => {
    const v = annotateVerse(68, 6, { riwayah: WARSH_AZRAQ, corpus: corpus() });
    const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "باييكم")!;
    expect(word).toBeDefined();
    expect(v.annotations.filter(a => a.rule === "idgham-mithlayn" && a.range[0] >= word.start && a.range[1] <= word.end)).toEqual([]);
    expect(v.annotations.some(a => a.rule === "silent" && a.confidence === "flagged" && a.range[0] >= word.start && a.range[1] <= word.end)).toBe(true);
    expect(annotate("اِ۪ضْرِب بِّعَصَاكَ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "idgham-mithlayn")).toBe(true);
    expect(annotate("حَيْ يَّحْيَا", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "idgham-mithlayn")).toBe(true);
    const related = annotateVerse(51, 47, { riwayah: WARSH_AZRAQ, corpus: corpus() });
    const ayyid = tokenize(related.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "باييد")!;
    expect(ayyid).toBeDefined();
    expect(related.annotations.some(a => a.rule === "idgham-mithlayn" && a.range[0] >= ayyid.start && a.range[1] <= ayyid.end)).toBe(false);
  });
  it("sounds the dāl of opening ṣād in connection and at a stop", () => {
    const c = corpus();
    for (const s of [7, 19, 38]) {
      const v = annotateVerse(s, 1, { riwayah: WARSH_AZRAQ, corpus: c });
      const word = tokenize(v.text, { profile: "kfgqpc" }).words[0]!;
      const sad = word.letters.find(l => l.base === 0x0635)!;
      const here = (a: Annotation) => a.range[0] === sad.start && a.range[1] === sad.end;
      expect(v.annotations.some(a => a.rule === "qalqalah-sughra" && here(a)), `${s}:1 joined`).toBe(true);
      const stopped = annotateVerse(s, 1, { riwayah: WARSH_AZRAQ, corpus: c, stopAt: 0 });
      expect(stopped.annotations.some(a => a.rule === "qalqalah-kubra" && here(a)), `${s}:1 stopped`).toBe(true);
    }
    expect(annotate("قَٓ وَالْقُرْءَانِ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 50, ayah: 1 }, stopAt: 0 }).some(a => a.rule === "qalqalah-kubra")).toBe(false);
    const both = annotate("صٓ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 38, ayah: 1 }, mode: "both" });
    expect(both.find(a => a.rule === "qalqalah-sughra")?.appliesIn).toBe("wasl");
    expect(both.find(a => a.rule === "qalqalah-kubra")?.appliesIn).toBe("waqf");
    expect(annotate("صٓ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "qalqalah-sughra" || a.rule === "qalqalah-kubra")).toBe(false);
  });
  it("identifies the deleted hamzah in both al-ṣābīn and al-ṣābūn", () => {
    const c = corpus();
    for (const [s, a, ending] of [[2,61,"بين"],[5,71,"بون"],[22,17,"بين"]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: c });
      const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w).includes("الص") && tanwinSkeleton(w).endsWith(ending))!;
      expect(word, `${s}:${a}`).toBeDefined();
      const deletion = v.annotations.find(x => x.rule === "hadhf-hamzah" && x.range[0] >= word.start && x.range[1] <= word.end);
      expect(deletion?.confidence, `${s}:${a}`).toBe("certain");
      expect(deletion?.citation.lines).toContain(460);
    }
    expect(annotate("وَالصَّٰبِرِينَ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "hadhf-hamzah")).toBe(false);
    expect(annotate("وَالصَّٰبِئِينَ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "hadhf-hamzah")).toBe(false);
    expect(annotate("وَالصَّٰبِينَ", { riwayah: WARSH_AZRAQ }).find(a => a.rule === "hadhf-hamzah")?.confidence).toBe("flagged");
    const unrelated = tokenize("وَالصَّٰبِرِينَ").words[0]!;
    expect(annotate("وَالصَّٰبِينَ", { riwayah: WARSH_AZRAQ, alignedSourceWords: [unrelated] }).some(a => a.rule === "hadhf-hamzah")).toBe(false);
    expect(RECITATION_RULE_META["hadhf-hamzah"].name.english).toBe("hamzah deletion");
    expect(CORE_RECITATION_RULE_META["hadhf-hamzah"]).toEqual(RECITATION_RULE_META["hadhf-hamzah"]);
  });
});

it("exposes transmitted readings on the public annotate result type", () => {
  const annotation: Annotation = annotate("إِيمَٰنٞ", { riwayah: WARSH_AZRAQ }).find(a => a.rule === "madd-badal")!;
  expect(annotation.transmittedReadings?.map(r => r.reading)).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
  const ordinary: Annotation = annotate("بَتَ", { riwayah: WARSH_AZRAQ })[0]!;
  expect(ordinary?.transmittedReadings).toBeUndefined();
});
