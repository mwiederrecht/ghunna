import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { existsSync, readFileSync } from "node:fs";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";

const params = { ...WARSH_AZRAQ, maddBadal: 6 as const };
const badal = (text: string) => annotate(text, { riwayah: params }).filter((a) => a.rule === "madd-badal");

describe("Warsh fixed-hamzah badal subset", () => {
  it("recognizes long ā written on its carrier in the ādam and āyah forms", () => {
    for (const text of ["لِأٓدَمَ", "لَأٓيَةٗ", "لَأٓيَٰتٖ", "لَأيَةٗ", "وَلَأٓمُرَنَّهُمْ", "لَأٓتِيَةٞ", "لِأٓبَآئِهِمْ"]) {
      expect(badal(text)[0]?.counts).toBe(6);
    }
    expect(badal("لَأَخِيهِ")).toEqual([]); // a short vowel, not the long ā in āyah
    expect(annotate("لَأٓتٖ", { riwayah: params, mode: "stop" }).some((a) => a.rule === "madd-badal")).toBe(false); // final stop supersedes badal
  });
  it("derives alif, yāʾ and wāw after a fixed hamzah", () => {
    for (const text of ["ءَامَنُواْ", "إِيمَٰنٞ", "أُوتُواْ"]) {
      expect(badal(text)[0]!.counts).toBe(6);
    }
  });
  it("keeps the transmitted exceptions at two counts", () => {
    for (const text of ["اِ۬لْقُرْءَانُ", "إِسْرَآءِيلَ", "مَسْـُٔولاٗ"]) {
      const annotation = badal(text)[0]!;
      expect(annotation.counts).toBe(2);
      expect(annotation.citation.lines).toEqual([173]);
    }
  });
  it("restricts badal after hamzat al-waṣl at a fresh start", () => {
    for (const text of ["اِ۪يتِنَا", "اُ۪يذَن", "اِ۟وتُمِنَ"]) {
      const a = annotate(text, { riwayah: params, startFresh: true });
      expect(a.find((x) => x.rule === "madd-badal" && x.citation.lines.includes(214))?.counts).toBe(2);
      expect(a.some((x) => x.rule === "ibdal-hamzah" && x.citation.lines.includes(214))).toBe(true);
      expect(annotate(text, { riwayah: params }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(214))).toBe(false);
    }
    expect(annotate("أُوتُواْ", { riwayah: params, startFresh: true }).some((x) => x.rule === "madd-badal" && x.citation.lines.includes(214))).toBe(false); // Initial qaṭʿ, not hamzat al-waṣl.
  });
  it("does not lengthen the short hamzah vowel in saʾurīkum", () => {
    // al-Budūr, al-Aʿrāf on saʾurīkum; al-Nashr vol. 1 p. 456.
    const text = "سَأُوْرِيكُمْ";
    const word = tokenize(text, { profile: "kfgqpc" }).words[0]!;
    const waw = word.letters.find(x => x.base === 0x0648)!;
    const annotations = annotate(text, { riwayah: params });
    expect(annotations.some(a => a.rule === "madd-badal" && a.range[0] <= waw.start && waw.start < a.range[1])).toBe(false);
    expect(annotations.some(a => a.rule === "madd-tabii" && a.range[0] <= waw.start && waw.start < a.range[1])).toBe(false);
    const dispute = annotations.find(a => a.rule === "silent" && a.range[0] <= waw.start && waw.start < a.range[1]);
    expect(dispute?.confidence).toBe("flagged");
    expect(dispute?.derivation).toContain("al-Dānī");
    expect(dispute?.derivation).toContain("al-Nashr");
    expect(badal("سَأُوتِيكُمْ").some(a => a.counts === 6)).toBe(true);
  });
  it("does not treat a madd before hamzah as badal", () => {
    expect(badal("شَآءَ")).toEqual([]); // hamzah follows the madd, not vice versa
  });
  it("recognizes long alif after article naql without treating every alif seat as long", () => {
    for (const text of ["اِ۬لَاخِرِ", "اُ۬لَاخِرَةُ", "اَ۬لَايَٰتِ"]) {
      expect(badal(text)[0]!.counts).toBe(6);
      expect(badal(text)[0]!.citation.lines).toEqual([171, 172, 226]);
      expect(badal(text)[0]!.confidence).toBe("certain");
    }
    expect(badal("اِ۬لَارْضِ")).toEqual([]); // hamzah seat before sākin rāʾ, no long alif
    expect(badal("اَ۬لَابِ")).toEqual([]); // the father: hamzah seat, not ā
    expect(annotate("اُ۬لَاخِرَةُ", { riwayah: { ...params, startOnNaqlArticle: "lam" }, startFresh: true }).find((a) => a.rule === "madd-badal")?.counts).toBe(2);
  });
  it("shows the transmitted policies for the wāw of ʿādan al-ūlā", () => {
    const text = "عَاداٗ اَ۬لُّاول۪ىٰ";
    const a = badal(text).find((x) => x.citation.lines.includes(230))!;
    expect(a.counts).toBe(2);
    expect(a.wajh).toEqual({ selected: "qasr-only", options: ["qasr-only", "three-lengths"] });
    const alternate = annotate(text, { riwayah: { ...params, ulaBadal: "three-lengths" } }).find((x) => x.rule === "madd-badal" && x.citation.lines.includes(230))!;
    expect(alternate.counts).toBe(6);
    expect(annotate(text, { riwayah: params }).some((x) => x.rule === "idgham-bila-ghunnah" && x.citation.lines.includes(230))).toBe(true);
    expect(annotate(text, { riwayah: params, stopAt: 0 }).some((x) => x.rule === "idgham-bila-ghunnah" && x.citation.lines.includes(230))).toBe(false);
    for (const text of ["سِيرَتَهَا اِ۬لُاول۪ىٰ", "وَالُاول۪ىٰ", "اِ۬لُاول۪ىٰ"]) {
      expect(badal(text).find((x) => x.citation.lines.includes(230))?.counts).toBe(6);
    }
    const start = annotate("اَ۬لُاول۪ىٰ", { riwayah: { ...params, startOnNaqlArticle: "lam" }, startFresh: true });
    expect(start.find((x) => x.rule === "madd-badal" && x.citation.lines.includes(230))?.counts).toBe(2);
    expect(start.find((x) => x.rule === "naql")?.wajh).toEqual({ selected: "lam", options: ["hamzat-wasl", "lam"] });
    expect(badal("اَ۬لَارْضِ").some((x) => x.citation.lines.includes(230))).toBe(false); // a different naql article, with no wāw of al-ūlā
  });
  it("derives ordinary badal in non-interrogative al-ān", () => {
    for (const text of ["اُ۬لَٰنَ", "اَ۬لَٰنَ", "اِ۬لَٰنَ"]) {
      expect(badal(text).find((x) => x.citation.lines.includes(233))?.counts).toBe(6);
      expect(annotate(text, { riwayah: params, mode: "stop" }).some((x) => x.rule === "madd-badal")).toBe(false);
      expect(annotate(text, { riwayah: { ...params, startOnNaqlArticle: "lam" }, startFresh: true }).find((x) => x.rule === "madd-badal")?.counts).toBe(2);
    }
    expect(badal("ءَالَٰنَ").some((x) => x.citation.lines.includes(233))).toBe(false); // Interrogative āl-āna has its own treatment.
  });
  it("keeps yuʾākhidh inflections at qaṣr despite a long selected badal", () => {
    for (const text of ["يُوَ۬اخِذُكُمُ", "تُوَ۬اخِذْنَا", "يُوَ۬اخِذُ"]) {
      const a = badal(text).find((ann) => ann.citation.lines.includes(174))!;
      expect(a.counts).toBe(2);
      expect(a.confidence).toBe("certain");
      expect(a.derivation).toContain("2, 4 or 6");
      expect(a.derivation).toContain("Al-Wāfī");
    }
    expect(badal("يُوَافِقُ").some((a) => a.citation.lines.includes(174))).toBe(false); // different root
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
    "finds the yuʾākhidh exception in all seven corpus verses", () => {
      const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
      const corpus = loadRiwayahCorpus(rows);
      for (const [s, a] of [[2, 223], [2, 285], [5, 91], [16, 61], [18, 57], [18, 72], [35, 46]] as const) {
        expect(annotateVerse(s, a, { riwayah: params, corpus }).annotations.some((ann) => ann.rule === "madd-badal" && ann.citation.lines.includes(174))).toBe(true);
      }
    }
  );
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("keeps the uncertain origin of sāla separate from its natural length", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const annotations = annotateVerse(70, 1, { riwayah: params, corpus }).annotations;
    expect(annotations.some(a => a.rule === "madd-tabii" && a.counts === 2 && a.confidence === "certain")).toBe(true);
    expect(annotations.find(a => a.rule === "ibdal-hamzah" && a.citation.lines.includes(1081))?.confidence).toBe("flagged");
  });
  it("does not claim a continuation badal at a stop where ʿāriḍ can supersede it", () => {
    const text = "اِ۬لْقُرْءَانُ";
    expect(annotate(text, { riwayah: params, mode: "stop" }).some((a) => a.rule === "madd-badal")).toBe(false);
    expect(annotate(text, { riwayah: params, mode: "both" }).find((a) => a.rule === "madd-badal")!.appliesIn).toBe("wasl");
  });
});
