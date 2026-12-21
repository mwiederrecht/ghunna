import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const opts = { riwayah: WARSH_AZRAQ };
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

describe("Warsh ṣilah before qaṭʿ hamzah", () => {
  it("uses two-count hāʾ ṣilah before an ordinary following consonant", () => {
    for (const text of ["بِهِۦ بَصِيرٞ", "لَهُۥ مَا", "إِنَّهُۥ كَانَ"]) {
      const a = annotate(text, opts);
      expect(a.some((x) => x.rule === "sila-ha-kinayah")).toBe(true);
      expect(a.some((x) => x.rule === "madd-tabii" && x.counts === 2)).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((x) => x.rule === "sila-ha-kinayah")).toBe(false);
    }
    expect(annotate("فِيهِ مُهَاناٗ", opts).some((x) => x.rule === "sila-ha-kinayah")).toBe(false); // no linking letter in this Warsh form
  });
  it("finds separated madd before hamzah when a written alif follows the madd", () => {
    for (const text of ["اَ۬لرِّبَوٰٓاْ إِن", "تَلْوُۥٓاْ أَوْ", "فَأْوُۥٓاْ إِلَىٰ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "madd-munfasil" && a.counts === 6)).toBe(true);
    }
  });
  it("derives plural mīm ṣilah and its six-count separated madd", () => {
    const text = "عَلَيْهِمُۥٓ ءَانذَرْتَهُمْ";
    const a = annotate(text, opts);
    expect(a.find((x) => x.rule === "sila-mim-jam")!.citation.lines).toEqual([112]);
    expect(a.find((x) => x.rule === "madd-munfasil")!.counts).toBe(6);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((x) => x.rule === "sila-mim-jam" || x.rule === "madd-munfasil")).toBe(false);
    expect(annotate("عَلَيْهِمْ مِنْ", opts).some((x) => x.rule === "sila-mim-jam")).toBe(false); // no ṣilah before mīm
  });
  it("recognizes written hāʾ ṣilah before hamzah", () => {
    const text = "بِهِۦٓ أَنْ";
    expect(annotate(text, opts).some((x) => x.rule === "sila-ha-kinayah")).toBe(true);
    expect(annotate(text, opts).find((x) => x.rule === "madd-munfasil")!.counts).toBe(6);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((x) => x.rule === "madd-munfasil")).toBe(false);
    expect(annotate("بِهِۦ قَالَ", opts).some((x) => x.rule === "madd-munfasil")).toBe(false); // no following hamzah
  });
  it("keeps a structural stop sign out of the trigger when it interrupts marks", () => {
    const withHint = annotate("لَهُۥۖٓ أَلَا", opts);
    const withoutHint = annotate("لَهُۥۖ أَلَا", opts);
    for (const rule of ["sila-ha-kinayah", "madd-munfasil"] as const) {
      const a = withHint.find((x) => x.rule === rule)!;
      const b = withoutHint.find((x) => x.rule === rule)!;
      expect(a.trigger.letters.replace(/ٓ/gu, "")).toBe(b.trigger.letters);
    }
  });
  it("recognizes yāʾ, plural wāw with silent alif, and dagger alif before hamzah", () => {
    for (const text of ["فِےٓ ءَاذَانِ", "قَالُوٓاْ إِنَّمَا", "عَلَىٰٓ أَبْصَارِهِمْ"]) {
      const ann = annotate(text, opts).find((x) => x.rule === "madd-munfasil")!;
      expect(ann.counts).toBe(6);
      expect(ann.confidence).toBe("certain");
      expect(annotate(text, { ...opts, stopAt: 0 }).some((x) => x.rule === "madd-munfasil")).toBe(false);
    }
    expect(annotate("قَالُواْ رَبَّنَا", opts).some((x) => x.rule === "madd-munfasil")).toBe(false); // next word has no hamzah
  });
  it.skipIf(!existsSync(path))("finds three distinct corpus verses for each linking case", () => {
    const rows = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(rows);
    for (const [rule, refs] of Object.entries({ "sila-mim-jam": ["2:5", "2:12", "2:13"], "sila-ha-kinayah": ["2:25", "2:26", "2:66"] })) {
      for (const ref of refs) {
        const [s, a] = ref.split(":").map(Number);
        expect(annotateVerse(s!, a!, { ...opts, corpus }).annotations.some((x) => x.rule === rule), ref).toBe(true);
      }
    }
  });
});
