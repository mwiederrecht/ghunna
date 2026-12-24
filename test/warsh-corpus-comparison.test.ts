import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Annotation, RuleId } from "../src/annotation.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
function overlaps(text: string, anns: Annotation[], needle: string, rule: RuleId): boolean {
  const offset = text.indexOf(needle);
  expect(offset).toBeGreaterThanOrEqual(0);
  const start = [...text.slice(0, offset)].length, end = start + [...needle].length;
  return anns.some((a) => a.rule === rule && a.range[0] < end && start < a.range[1]);
}
describe.skipIf(!corpus)("comparison findings in supplied verses", () => {
  it("finds naql at four tanwīn or consonant junctions", () => {
    for (const [s, a, word] of [[2, 9, "اَلِيمُۢ"], [2, 35, "اِلَىٰ"], [2, 44, "اِلَّا"], [2, 82, "اَخَذْنَا"]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      expect(overlaps(v.text, v.annotations, word, "naql")).toBe(true);
    }
  });
  it("finds the substituted fāʾ hamzah in three verses", () => {
    for (const [s, a, word] of [[2, 22, "فَاتُواْ"], [2, 37, "يَاتِيَنَّكُم"], [2, 43, "أَتَامُرُونَ"]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      expect(overlaps(v.text, v.annotations, word, "ibdal-hamzah")).toBe(true);
    }
  });
  it("finds lāzim for the chosen ibdāl reading in four verses", () => {
    for (const [s, a, word] of [[2, 5, "ءَآنذَرْتَهُمُۥٓ"], [3, 20, "ءَآسْلَمْتُمْ"], [3, 80, "ءَآقْرَرْتُمْ"], [3, 65, "هَآنتُمْ"]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      expect(overlaps(v.text, v.annotations, word, "madd-lazim-kalimi-mukhaffaf")).toBe(true);
    }
  });
  it("does not call the moving mīm sākin in four verses", () => {
    for (const [s, a, word] of [[2, 82, "وَالْيَتَٰم۪ىٰ"], [6, 51, "اِ۬لَاعْم۪ىٰ"], [8, 17, "رَم۪ىٰ"], [9, 35, "يُحْم۪ىٰ"]] as const) {
      const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
      expect(overlaps(v.text, v.annotations, word, "izhar-shafawi")).toBe(false);
    }
  });
});
