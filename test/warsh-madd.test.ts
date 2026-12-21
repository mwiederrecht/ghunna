import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

const opts = { riwayah: WARSH_AZRAQ };
describe("Warsh madd before a written hamzah", () => {
  it("derives connected madd for different written madd letters", () => {
    for (const text of ["أُوْلَٰٓئِكَ", "اَ۬لنَّبِيٓـِٕۧنَ", "سُوٓءٖ", "نَبِيٓـٔاٗ", "سُوٓءاً", "هَنِيٓـٔاٗ"]) {
      const ann = annotate(text, opts).find((a) => a.rule === "madd-muttasil")!;
      expect(ann.counts).toBe(6);
      expect(ann.confidence).toBe("certain");
    }
  });
  it("treats joined vocative and deictic particles as separated madd", () => {
    for (const text of ["يَٰٓأَيُّهَا", "هَٰٓؤُلَآءِ", "وَيَٰٓأَيُّهَا"]) {
      const anns = annotate(text, opts);
      expect(anns.some((a) => a.rule === "madd-munfasil" && a.counts === 6)).toBe(true);
    }
    const a = annotate("أُوْلَٰٓئِكَ", opts);
    expect(a.some((x) => x.rule === "madd-munfasil")).toBe(false); // not a yāʾ or hāʾ particle
  });
  it("recognizes hamzah before an inferred tanwīn seat without reading the small mīm", () => {
    const text = "هَنِيٓـٔاَۢ بِمَا";
    const annotation = annotate(text, opts).find((x) => x.rule === "madd-muttasil")!;
    expect(annotation.counts).toBe(6);
    expect(annotation.confidence).toBe("flagged"); // the tanwīn is inferred from a separately sourced lexical form
    expect(annotate(text.replace("ۢ", ""), opts).some((x) => x.rule === "madd-muttasil")).toBe(true);
  });
  it("recognizes the long wāw in al-sūʾā when the hamzah's vowel is implicit", () => {
    for (const text of ["اُ۬لسُّوٓأ۪ىٰ", "اُلسُّوأىٰ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "madd-muttasil" && a.counts === 6)).toBe(true);
    }
  });
  it("lengthens anā before open or ḍammah-bearing hamzah, and ʾinnā before hamzah", () => {
    for (const text of ["أَنَآ أُحْيِے", "أَنَآ أَوَّلُ", "إِنَّآ إِلَيْكَ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "madd-munfasil" && a.counts === 6)).toBe(true);
    }
    expect(annotate("أَنَا إِلَّا", opts).some((a) => a.rule === "madd-munfasil")).toBe(false); // anā before kasrah
  });
  it("recognizes fixed-sukūn word madd and excludes connecting alif", () => {
    for (const text of ["بِضَآرِّينَ", "كَآفَّةٗ", "دَآبَّةٖ", "أَتُحَٰٓجُّونِے", "تُشَٰٓقُّونِ", "وَالصَّٰٓفَّٰتِ"]) {
      const a = annotate(text, opts).find((x) => x.rule === "madd-lazim-kalimi-muthaqqal")!;
      expect(a.counts).toBe(6);
      expect(a.confidence).toBe("certain");
    }
    expect(annotate("اَفَاتَّخَذتُّم", opts).some((x) => x.rule === "madd-lazim-kalimi-muthaqqal")).toBe(false); // connective alif
  });
});
